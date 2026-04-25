"""
GET /api/v1/health  – liveness + readiness probe
"""
from flask import jsonify, Blueprint
from ..extensions import db

health_bp = Blueprint("health", __name__)


@health_bp.route("/health", methods=["GET"])
def health():
    try:
        db.session.execute(db.text("SELECT 1"))
        db_status = "ok"
    except Exception as e:
        db_status = f"error: {e}"

    return jsonify({
        "status": "ok" if db_status == "ok" else "degraded",
        "database": db_status,
    }), 200
