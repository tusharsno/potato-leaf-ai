"""
Image preprocessing.
The SAME functions are used for training (notebooks) and prediction (backend),
so an uploaded photo is prepared exactly like a training photo.
"""
import cv2
import numpy as np

CLASS_NAMES = ["Early_blight", "Late_blight", "healthy"]

HANDCRAFTED_SIZE = 128          # image size for the handcrafted model
CNN_SIZE = 224                  # image size expected by ResNet18

# Mean and standard deviation of ImageNet (ResNet18 was pre-trained on it)
IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


def read_image(path):
    """Read an image from disk in RGB colour order."""
    image = cv2.imread(str(path), cv2.IMREAD_COLOR)
    return cv2.cvtColor(image, cv2.COLOR_BGR2RGB)


def resize_image(image, size):
    return cv2.resize(image, (size, size), interpolation=cv2.INTER_AREA)


def remove_noise(image):
    """A small Gaussian blur removes camera noise."""
    return cv2.GaussianBlur(image, (3, 3), 0)


def prepare_for_handcrafted(image):
    """Step 1: resize, Step 2: remove noise."""
    image = resize_image(image, HANDCRAFTED_SIZE)
    return remove_noise(image)


def normalize_for_cnn(image):
    """Scale pixels to 0-1, normalise, and move channels first (3, H, W)."""
    image = image.astype(np.float32) / 255.0
    image = (image - IMAGENET_MEAN) / IMAGENET_STD
    return image.transpose(2, 0, 1).astype(np.float32)


def prepare_for_cnn(image):
    return normalize_for_cnn(resize_image(image, CNN_SIZE))
