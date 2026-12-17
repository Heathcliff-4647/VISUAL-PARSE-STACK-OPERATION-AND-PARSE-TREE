import os
from extensions import db

def init_db(app):
    db_path = app.config.get('SQLALCHEMY_DATABASE_URI', '')
    if db_path.startswith('sqlite:///'):
        file_path = db_path.replace('sqlite:///', '')
        dir_name = os.path.dirname(file_path)
        if dir_name and not os.path.exists(dir_name):
            os.makedirs(dir_name, exist_ok=True)
            
    with app.app_context():
        db.create_all()
        print("[Database] All SQLite tables initialized.")
