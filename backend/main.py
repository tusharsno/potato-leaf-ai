"""Prediction API. Loads the two trained models and answers the web app."""
import base64
import sys
import time
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, File, HTTPException, UploadFile
from skimage.feature import hog

ML = Path(__file__).resolve().parent.parent / "ml"
sys.path.insert(0, str(ML))
from features import extract_features                       # noqa: E402
from preprocessing import (CLASS_NAMES, prepare_for_cnn,    # noqa: E402
                           prepare_for_handcrafted, resize_image)

MAX_BYTES = 8 * 1024 * 1024
providers = ["CPUExecutionProvider"]
handcrafted = ort.InferenceSession(str(ML / "models" / "handcrafted.onnx"), providers=providers)
cnn = ort.InferenceSession(str(ML / "models" / "cnn.onnx"), providers=providers)
fc_weights = np.load(ML / "models" / "cnn_fc_weights.npy")

app = FastAPI(title="Potato Leaf AI")


def to_data_url(rgb):
    ok, buffer = cv2.imencode(".png", cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR) if rgb.ndim == 3 else rgb)
    return "data:image/png;base64," + base64.b64encode(buffer).decode()


def result(probabilities, started):
    best = int(np.argmax(probabilities))
    return {
        "label": CLASS_NAMES[best],
        "confidence": float(probabilities[best]),
        "probabilities": {name: float(p) for name, p in zip(CLASS_NAMES, probabilities)},
        "timeMs": round((time.perf_counter() - started) * 1000),
    }


def leaf_coverage(rgb):
    """Rough check: how much of the image has leaf-like colours (green, yellow, brown)."""
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    mask = cv2.inRange(hsv, (8, 40, 30), (95, 255, 255))
    return float(mask.mean() / 255)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict")
def predict(file: UploadFile = File(...)):
    content = file.file.read(MAX_BYTES + 1)
    if len(content) > MAX_BYTES:
        raise HTTPException(413, "Image is larger than 8 MB.")
    decoded = cv2.imdecode(np.frombuffer(content, np.uint8), cv2.IMREAD_COLOR) if content else None
    if decoded is None:
        raise HTTPException(400, "This file is not a readable image (use JPG or PNG).")
    image = cv2.cvtColor(decoded, cv2.COLOR_BGR2RGB)
    # Training images are 256 x 256, so bring every upload to the same size first
    image = resize_image(image, 256)

    # Model 1: handcrafted features
    started = time.perf_counter()
    prepared = prepare_for_handcrafted(image)
    features = extract_features(prepared)[None]
    probabilities = handcrafted.run(None, {"features": features})[1][0]
    first = result(probabilities, started)

    # Model 2: automated features (CNN)
    started = time.perf_counter()
    scores, maps = cnn.run(None, {"image": prepare_for_cnn(image)[None]})
    exp = np.exp(scores[0] - scores[0].max())
    second = result(exp / exp.sum(), started)

    # Heatmap: which region made the CNN choose its class
    best = int(np.argmax(scores[0]))
    cam = np.maximum(np.tensordot(fc_weights[best], maps[0], axes=1), 0)
    cam = cv2.resize(cam / (cam.max() + 1e-8), (256, 256))
    heat = cv2.cvtColor(cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET), cv2.COLOR_BGR2RGB)
    overlay = cv2.addWeighted(image, 0.6, heat, 0.4, 0)

    # Pictures of the processing steps
    gray = cv2.cvtColor(prepared, cv2.COLOR_RGB2GRAY)
    _, edges = hog(gray, orientations=9, pixels_per_cell=(8, 8), cells_per_block=(2, 2), visualize=True)
    edges = np.uint8(255 * np.clip(edges / (np.percentile(edges, 99) + 1e-8), 0, 1))

    return {
        "handcrafted": first,
        "cnn": second,
        "leafCoverage": leaf_coverage(image),
        "steps": [
            {"title": "Input", "note": "Resized to 256 x 256", "image": to_data_url(image)},
            {"title": "Denoised", "note": "128 x 128 + Gaussian blur", "image": to_data_url(prepared)},
            {"title": "Grayscale", "note": "Used for texture features", "image": to_data_url(gray)},
            {"title": "HOG edges", "note": "Shape features", "image": to_data_url(edges)},
            {"title": "CNN heatmap", "note": "Where ResNet18 looked", "image": to_data_url(overlay)},
        ],
    }
