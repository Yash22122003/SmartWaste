"""
GET /api/v1/stats  – aggregate statistics per category
"""
from flask import jsonify, Blueprint
from sqlalchemy import func
from ..extensions import db
from ..models import ClassificationRecord

stats_bp = Blueprint("stats", __name__)


@stats_bp.route("/stats", methods=["GET"])
def get_stats():
    rows = (
        db.session.query(
            ClassificationRecord.category,
            func.count(ClassificationRecord.id).label("count"),
            func.avg(ClassificationRecord.confidence).label("avg_confidence"),
        )
        .group_by(ClassificationRecord.category)
        .all()
    )

    total = sum(r.count for r in rows)

    stats = [
        {
            "category":       r.category,
            "count":          r.count,
            "percentage":     round(r.count / total * 100, 2) if total else 0,
            "avg_confidence": round((r.avg_confidence or 0) * 100, 2),
        }
        for r in rows
    ]

    return jsonify({"total": total, "categories": stats}), 200
