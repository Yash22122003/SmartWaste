"""
SmartWaste ML Training Script
Trains a Random Forest classifier for waste categorization.
Run: python train_model.py
"""

import os
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import joblib

# ─── Reproducibility ────────────────────────────────────────────────────────
SEED = 42
np.random.seed(SEED)

# ─── Waste Categories ────────────────────────────────────────────────────────
CATEGORIES = [
    "Plastic",
    "Paper",
    "Glass",
    "Metal",
    "Organic",
    "E-Waste",
    "Hazardous",
    "Textile",
]

N_SAMPLES = 8000  # samples per category


def generate_features_for_category(category: str, n: int) -> np.ndarray:
    """
    Generate synthetic feature vectors per waste category.
    Features (12 total):
        0  - weight_g          (grams)
        1  - volume_cm3        (cubic centimetres)
        2  - density           (weight / volume)
        3  - is_transparent    (0/1)
        4  - is_magnetic       (0/1)
        5  - has_label         (0/1)
        6  - moisture_pct      (0-100)
        7  - hardness          (0-10 Mohs-like scale)
        8  - color_hue         (0-360 degrees)
        9  - surface_roughness (0-1)
        10 - recyclability     (0-1)
        11 - biodegradable     (0-1)
    """
    rng = np.random.default_rng(SEED)

    params = {
        "Plastic": dict(
            weight=(50, 20), volume=(500, 150), transparent=(0.4,),
            magnetic=(0.02,), label=(0.7,), moisture=(5, 3),
            hardness=(3, 1), hue=(200, 60), roughness=(0.2, 0.1),
            recyclability=(0.6, 0.1), biodegradable=(0.05, 0.02),
        ),
        "Paper": dict(
            weight=(30, 10), volume=(200, 80), transparent=(0.1,),
            magnetic=(0.01,), label=(0.5,), moisture=(12, 5),
            hardness=(1, 0.5), hue=(50, 30), roughness=(0.3, 0.1),
            recyclability=(0.8, 0.1), biodegradable=(0.7, 0.1),
        ),
        "Glass": dict(
            weight=(400, 100), volume=(600, 200), transparent=(0.7,),
            magnetic=(0.01,), label=(0.5,), moisture=(2, 1),
            hardness=(7, 0.5), hue=(180, 40), roughness=(0.05, 0.03),
            recyclability=(0.9, 0.05), biodegradable=(0.01, 0.01),
        ),
        "Metal": dict(
            weight=(500, 150), volume=(300, 100), transparent=(0.0,),
            magnetic=(0.75,), label=(0.3,), moisture=(3, 2),
            hardness=(6, 1.5), hue=(220, 30), roughness=(0.15, 0.08),
            recyclability=(0.95, 0.03), biodegradable=(0.01, 0.01),
        ),
        "Organic": dict(
            weight=(200, 80), volume=(400, 150), transparent=(0.05,),
            magnetic=(0.01,), label=(0.1,), moisture=(70, 15),
            hardness=(1, 0.5), hue=(80, 40), roughness=(0.5, 0.15),
            recyclability=(0.2, 0.1), biodegradable=(0.95, 0.04),
        ),
        "E-Waste": dict(
            weight=(600, 200), volume=(800, 250), transparent=(0.1,),
            magnetic=(0.4,), label=(0.8,), moisture=(2, 1),
            hardness=(4, 1), hue=(250, 50), roughness=(0.25, 0.1),
            recyclability=(0.5, 0.1), biodegradable=(0.02, 0.01),
        ),
        "Hazardous": dict(
            weight=(300, 100), volume=(350, 120), transparent=(0.2,),
            magnetic=(0.15,), label=(0.6,), moisture=(20, 10),
            hardness=(2, 1), hue=(30, 20), roughness=(0.3, 0.1),
            recyclability=(0.15, 0.1), biodegradable=(0.1, 0.05),
        ),
        "Textile": dict(
            weight=(150, 60), volume=(700, 200), transparent=(0.05,),
            magnetic=(0.02,), label=(0.4,), moisture=(8, 4),
            hardness=(1, 0.5), hue=(150, 70), roughness=(0.6, 0.15),
            recyclability=(0.4, 0.1), biodegradable=(0.5, 0.15),
        ),
    }

    p = params[category]
    weight    = rng.normal(*p["weight"], n).clip(1, 2000)
    volume    = rng.normal(*p["volume"], n).clip(1, 5000)
    density   = (weight / volume).clip(0.001, 20)
    transp    = (rng.random(n) < p["transparent"][0]).astype(float)
    magnetic  = (rng.random(n) < p["magnetic"][0]).astype(float)
    label     = (rng.random(n) < p["label"][0]).astype(float)
    moisture  = rng.normal(*p["moisture"], n).clip(0, 100)
    hardness  = rng.normal(*p["hardness"], n).clip(0, 10)
    hue       = rng.normal(*p["hue"], n) % 360
    roughness = rng.normal(*p["roughness"], n).clip(0, 1)
    recyclability = rng.normal(*p["recyclability"], n).clip(0, 1)
    biodeg    = rng.normal(*p["biodegradable"], n).clip(0, 1)

    return np.column_stack([
        weight, volume, density, transp, magnetic, label,
        moisture, hardness, hue, roughness, recyclability, biodeg,
    ])


def build_dataset() -> pd.DataFrame:
    frames = []
    for cat in CATEGORIES:
        X = generate_features_for_category(cat, N_SAMPLES)
        df = pd.DataFrame(X, columns=[
            "weight_g", "volume_cm3", "density", "is_transparent",
            "is_magnetic", "has_label", "moisture_pct", "hardness",
            "color_hue", "surface_roughness", "recyclability", "biodegradable",
        ])
        df["category"] = cat
        frames.append(df)
    return pd.concat(frames, ignore_index=True).sample(frac=1, random_state=SEED)


def train():
    print("📊 Generating synthetic dataset …")
    df = build_dataset()
    print(f"   Total samples : {len(df)}")
    print(f"   Class balance :\n{df['category'].value_counts()}\n")

    le = LabelEncoder()
    y = le.fit_transform(df["category"])
    X = df.drop("category", axis=1).values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=SEED, stratify=y
    )

    print("🌲 Training Random Forest …")
    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        min_samples_split=4,
        min_samples_leaf=2,
        max_features="sqrt",
        class_weight="balanced",
        n_jobs=-1,
        random_state=SEED,
    )
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n✅ Test Accuracy : {acc * 100:.2f}%\n")
    print(classification_report(y_test, y_pred, target_names=le.classes_))

    cv_scores = cross_val_score(clf, X, y, cv=5, scoring="accuracy", n_jobs=-1)
    print(f"📈 5-fold CV Accuracy : {cv_scores.mean() * 100:.2f}% ± {cv_scores.std() * 100:.2f}%")

    # ─── Persist artifacts ────────────────────────────────────────────────────
    # Always write relative to this script's directory (ml/models/)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    models_dir = os.path.join(script_dir, "models")
    os.makedirs(models_dir, exist_ok=True)
    clf_path = os.path.join(models_dir, "waste_classifier.pkl")
    enc_path = os.path.join(models_dir, "label_encoder.pkl")
    joblib.dump(clf, clf_path)
    joblib.dump(le,  enc_path)
    print(f"\n💾 Model saved → {clf_path}")
    print(f"💾 Encoder saved → {enc_path}")

    # Feature importance
    feat_names = [
        "weight_g", "volume_cm3", "density", "is_transparent",
        "is_magnetic", "has_label", "moisture_pct", "hardness",
        "color_hue", "surface_roughness", "recyclability", "biodegradable",
    ]
    importances = pd.Series(clf.feature_importances_, index=feat_names).sort_values(ascending=False)
    print("\n🔍 Feature Importances:")
    print(importances.to_string())


if __name__ == "__main__":
    train()
