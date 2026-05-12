from flask import Flask
from flask_cors import CORS
from app.core.database import init_db

def create_app():
    app = Flask(__name__)
    CORS(app) # Allow cross-origin requests from Frontend
    
    # Initialize database
    init_db()
    
    # Register API routes blueprint
    from app.api.routes import api_bp
    app.register_blueprint(api_bp, url_prefix="/api")

    @app.route("/", methods=["GET"])
    def health_check():
        return {"status": "success", "message": "Traffic AI Backend is running."}

    return app
