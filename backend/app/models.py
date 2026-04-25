"""
SmartWaste – SQLAlchemy Models
Waste classification record with B-tree indexes for fast querying.
"""
from datetime import datetime, timezone
from .extensions import db


class ClassificationRecord(db.Model):
    __tablename__ = "classification_records"

    id              = db.Column(db.Integer, primary_key=True)
    category        = db.Column(db.String(64), nullable=False, index=True)   # B-tree index
    confidence      = db.Column(db.Float,      nullable=False)
    weight_g        = db.Column(db.Float)
    volume_cm3      = db.Column(db.Float)
    density         = db.Column(db.Float)
    is_transparent  = db.Column(db.Boolean)
    is_magnetic     = db.Column(db.Boolean)
    has_label       = db.Column(db.Boolean)
    moisture_pct    = db.Column(db.Float)
    hardness        = db.Column(db.Float)
    color_hue       = db.Column(db.Float)
    surface_roughness = db.Column(db.Float)
    recyclability   = db.Column(db.Float)
    biodegradable   = db.Column(db.Float)
    disposal_tip    = db.Column(db.Text)
    created_at      = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        index=True,   # B-tree index on timestamp for range queries
    )

    # Composite index → fast category + time range queries
    __table_args__ = (
        db.Index("ix_category_created", "category", "created_at"),
    )

    def to_dict(self) -> dict:
        return {
            "id":               self.id,
            "category":         self.category,
            "confidence":       round(self.confidence * 100, 2),
            "features": {
                "weight_g":           self.weight_g,
                "volume_cm3":         self.volume_cm3,
                "density":            self.density,
                "is_transparent":     self.is_transparent,
                "is_magnetic":        self.is_magnetic,
                "has_label":          self.has_label,
                "moisture_pct":       self.moisture_pct,
                "hardness":           self.hardness,
                "color_hue":          self.color_hue,
                "surface_roughness":  self.surface_roughness,
                "recyclability":      self.recyclability,
                "biodegradable":      self.biodegradable,
            },
            "disposal_tip":  self.disposal_tip,
            "created_at":    self.created_at.isoformat() if self.created_at else None,
        }
