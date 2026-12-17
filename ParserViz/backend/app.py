import os
from flask import Flask, jsonify
from config import Config
from extensions import db, cors
from database.db import init_db

# Import Blueprints
from routes.auth_routes import auth_bp
from routes.grammar_routes import grammar_bp
from routes.parser_routes import parser_bp
from routes.upload_routes import upload_bp
from routes.history_routes import history_bp
from routes.report_routes import report_bp

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS for all routes and origins (with credentials and headers)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)

    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(grammar_bp)
    app.register_blueprint(parser_bp)
    app.register_blueprint(upload_bp)
    app.register_blueprint(history_bp)
    app.register_blueprint(report_bp)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'app': 'ParserViz API',
            'version': '1.0.0',
            'algorithms_supported': [
                'LL(1) Predictive Parser',
                'LR(0) Parser',
                'Canonical LR(1) Parser',
                'SLR(1) Parser',
                'LALR(1) Parser',
                'Operator Precedence Parser',
                'Shift-Reduce Parser'
            ]
        }), 200

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint not found.'}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error occurred.'}), 500

    # Initialize Database Tables
    init_db(app)

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='127.0.0.1', port=5000, debug=True)
