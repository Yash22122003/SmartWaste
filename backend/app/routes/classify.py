"""
POST /api/v1/classify
Accepts waste item features, runs ML inference, persists result to DB.
"""
from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models import ClassificationRecord
from ..services.ml_service import predict, FEATURE_ORDER

classify_bp = Blueprint("classify", __name__)

REQUIRED_FIELDS = {"weight_g", "volume_cm3"}


@classify_bp.route("/classify", methods=["POST"])
def classify():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be JSON"}), 400

    missing = REQUIRED_FIELDS - set(data.keys())
    if missing:
        return jsonify({"error": f"Missing required fields: {missing}"}), 422

    try:
        # Build feature dict (fill missing optional fields with 0)
        features = {f: float(data.get(f, 0)) for f in FEATURE_ORDER}
        result = predict(features)

        # Persist to PostgreSQL
        record = ClassificationRecord(
            category          = result["category"],
            confidence        = result["confidence"],
            disposal_tip      = result["disposal_tip"],
            **{k: features[k] for k in FEATURE_ORDER},
        )
        db.session.add(record)
        db.session.commit()

        return jsonify({
            "id":                   record.id,
            "category":             result["category"],
            "confidence":           round(result["confidence"] * 100, 2),
            "class_probabilities":  result["class_probabilities"],
            "disposal_tip":         result["disposal_tip"],
        }), 200

    except Exception as exc:
        db.session.rollback()
        return jsonify({"error": str(exc)}), 500
