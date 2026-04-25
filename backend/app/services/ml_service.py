"""
SmartWaste – ML Inference Service (singleton pattern)
Loads the model once at startup and exposes a predict() method.
"""
import os
import numpy as np
import joblib
from flask import current_app

_clf     = None
_encoder = None

DISPOSAL_TIPS = {
    "Plastic":   "Rinse the item, remove caps, and deposit in the blue recycling bin.",
    "Paper":     "Keep dry and flat. Shred sensitive documents. Place in the paper bin.",
    "Glass":     "Wrap broken glass safely. Deposit in the glass bank by color.",
    "Metal":     "Rinse cans thoroughly. Crush to save space. Place in the metal bin.",
    "Organic":   "Compost at home or use the brown bin. Avoid cooked meat in compost.",
    "E-Waste":   "Take to a certified e-waste collection point. Never landfill.",
    "Hazardous": "Seal tightly. Take to a hazardous waste facility. Do NOT drain.",
    "Textile":   "Donate wearable items. Use textile banks for unwearable clothes.",
}

FEATURE_ORDER = [
    "weight_g", "volume_cm3", "density", "is_transparent",
    "is_magnetic", "has_label", "moisture_pct", "hardness",
    "color_hue", "surface_roughness", "recyclability", "biodegradable",
]


def _load_models():
    global _clf, _encoder
    if _clf is None:
        model_path   = current_app.config["MODEL_PATH"]
        encoder_path = current_app.config["ENCODER_PATH"]
        _clf     = joblib.load(model_path)
        _encoder = joblib.load(encoder_path)


def predict(features: dict) -> dict:
    """
    Run inference on a feature dict.
    Returns category, confidence, per-class probabilities, and disposal tip.
    """
    _load_models()

    # Build feature vector in the correct order
    vec = np.array([[features.get(f, 0.0) for f in FEATURE_ORDER]], dtype=float)

    # Derived feature – density (in case caller omits it)
    w = features.get("weight_g", 1)
    v = features.get("volume_cm3", 1) or 1
    vec[0][2] = w / v  # override density

    proba  = _clf.predict_proba(vec)[0]
    idx    = int(np.argmax(proba))
    label  = _encoder.inverse_transform([idx])[0]
    conf   = float(proba[idx])

    class_proba = {
        cls: round(float(p) * 100, 2)
        for cls, p in zip(_encoder.classes_, proba)
    }

    return {
        "category":    label,
        "confidence":  conf,
        "class_probabilities": class_proba,
        "disposal_tip": DISPOSAL_TIPS.get(label, "Consult local waste guidelines."),
    }
