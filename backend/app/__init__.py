"""
SmartWaste – Flask Application Factory
"""
from flask import Flask
from flask_cors import CORS
from .extensions import db
from .config import get_config


def create_app(config_name: str = "default") -> Flask:
    app = Flask(__name__)
    app.config.from_object(get_config(config_name))

    # Extensions
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)

    # Blueprints
    from .routes.classify  import classify_bp
    from .routes.history   import history_bp
    from .routes.stats     import stats_bp
    from .routes.health    import health_bp

    app.register_blueprint(classify_bp,  url_prefix="/api/v1")
    app.register_blueprint(history_bp,   url_prefix="/api/v1")
    app.register_blueprint(stats_bp,     url_prefix="/api/v1")
    app.register_blueprint(health_bp,    url_prefix="/api/v1")

    # Create tables if they don't exist
    with app.app_context():
        db.create_all()

    return app
