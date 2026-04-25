"""
SmartWaste – Application Configuration
"""
import os
from dotenv import load_dotenv

load_dotenv()


class BaseConfig:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-in-prod")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    MODEL_PATH   = os.getenv("MODEL_PATH",   "ml/models/waste_classifier.pkl")
    ENCODER_PATH = os.getenv("ENCODER_PATH", "ml/models/label_encoder.pkl")


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    # Fall back to SQLite when PostgreSQL is not available locally
    _db_url = os.getenv("DATABASE_URL", "")
    SQLALCHEMY_DATABASE_URI = (
        _db_url if _db_url
        else "sqlite:///smartwaste_dev.db"
    )
    # SQLite doesn't support pool options — only add them for non-SQLite
    if (_db_url or "").startswith("postgresql"):
        SQLALCHEMY_ENGINE_OPTIONS = {
            "pool_pre_ping": True,
            "pool_size": 5,
            "max_overflow": 10,
        }


class ProductionConfig(BaseConfig):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_size": 10,
        "max_overflow": 20,
        "pool_timeout": 30,
    }


class TestingConfig(BaseConfig):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"


_config_map = {
    "development": DevelopmentConfig,
    "production":  ProductionConfig,
    "testing":     TestingConfig,
    "default":     DevelopmentConfig,
}


def get_config(name: str = "default"):
    return _config_map.get(name, DevelopmentConfig)
