"""
Handcrafted features: WE decide what the computer should look at.

    1. Colour  -> diseased leaves have brown / black / yellow areas
    2. Texture -> disease spots make the surface rough
    3. Shape   -> edges of the leaf and of the spots (HOG)
"""
import cv2
import numpy as np
from skimage.feature import graycomatrix, graycoprops, hog, local_binary_pattern


def color_features(image):
    """Colour histograms in HSV space + mean and standard deviation."""
    hsv = cv2.cvtColor(image, cv2.COLOR_RGB2HSV)

    hue = cv2.calcHist([hsv], [0], None, [32], [0, 180]).flatten()
    saturation = cv2.calcHist([hsv], [1], None, [16], [0, 256]).flatten()
    value = cv2.calcHist([hsv], [2], None, [16], [0, 256]).flatten()
    histogram = np.concatenate([hue, saturation, value])
    histogram = histogram / (image.shape[0] * image.shape[1])   # make it a ratio

    mean = hsv.reshape(-1, 3).mean(axis=0) / 255.0
    std = hsv.reshape(-1, 3).std(axis=0) / 255.0

    return np.concatenate([histogram, mean, std])               # 64 + 6 = 70


def texture_features(image):
    """GLCM (how neighbouring pixels relate) + LBP (small local patterns)."""
    gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)

    # GLCM: reduce to 32 gray levels, look at 2 distances and 4 directions
    glcm = graycomatrix(gray // 8, distances=[1, 3],
                        angles=[0, np.pi / 4, np.pi / 2, 3 * np.pi / 4],
                        levels=32, symmetric=True, normed=True)
    properties = ["contrast", "dissimilarity", "homogeneity", "energy", "correlation"]
    glcm_values = np.concatenate([graycoprops(glcm, p).flatten() for p in properties])

    # LBP: compare every pixel with its 8 neighbours
    lbp = local_binary_pattern(gray, P=8, R=1, method="uniform")
    lbp_histogram, _ = np.histogram(lbp, bins=10, range=(0, 10), density=True)

    return np.concatenate([glcm_values, lbp_histogram])          # 40 + 10 = 50


def shape_features(image):
    """HOG: histogram of edge directions in different parts of the image."""
    gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
    return hog(gray, orientations=9, pixels_per_cell=(32, 32),
               cells_per_block=(2, 2), block_norm="L2-Hys")      # 324


def extract_features(image):
    """Join all handcrafted features into one list of numbers."""
    return np.concatenate([
        color_features(image),
        texture_features(image),
        shape_features(image),
    ]).astype(np.float32)                                        # 444 features
