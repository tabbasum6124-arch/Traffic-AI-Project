import sqlite3
import os

def get_db_path():
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    os.makedirs(os.path.join(base_dir, "data"), exist_ok=True)
    return os.path.join(base_dir, "data", "traffic.db")

def init_db():
    """Initializes the database and creates the traffic_data table if it doesn't exist."""
    db_path = get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS traffic_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            time DATETIME DEFAULT CURRENT_TIMESTAMP,
            hour INTEGER,
            day INTEGER,
            vehicle_count INTEGER,
            current_traffic TEXT,
            predicted_traffic TEXT
        )
    ''')
    conn.commit()
    conn.close()

def get_db_connection():
    """Returns a database connection."""
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn
