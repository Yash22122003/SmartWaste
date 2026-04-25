"""
GET /api/v1/history          – paginated classification history
GET /api/v1/history/<id>     – single record detail
DELETE /api/v1/history/<id>  – delete a record
"""
from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models import ClassificationRecord

history_bp = Blueprint("history", __name__)


@history_bp.route("/history", methods=["GET"])
def get_history():
    page     = request.args.get("page",     1,    type=int)
    per_page = request.args.get("per_page", 20,   type=int)
    category = request.args.get("category", None)

    query = ClassificationRecord.query.order_by(
        ClassificationRecord.created_at.desc()
    )
    if category:
        query = query.filter(ClassificationRecord.category == category)

    pagination = query.paginate(page=page, per_page=min(per_page, 100), error_out=False)

    return jsonify({
        "records":    [r.to_dict() for r in pagination.items],
        "total":      pagination.total,
        "page":       pagination.page,
        "per_page":   pagination.per_page,
        "pages":      pagination.pages,
    }), 200


@history_bp.route("/history/<int:record_id>", methods=["GET"])
def get_record(record_id: int):
    record = ClassificationRecord.query.get_or_404(record_id)
    return jsonify(record.to_dict()), 200


@history_bp.route("/history/<int:record_id>", methods=["DELETE"])
def delete_record(record_id: int):
    record = ClassificationRecord.query.get_or_404(record_id)
    db.session.delete(record)
    db.session.commit()
    return jsonify({"message": f"Record {record_id} deleted."}), 200
