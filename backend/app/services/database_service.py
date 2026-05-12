import datetime
import pandas as pd
from app.core.database import get_db_connection

class DatabaseService:
    @staticmethod
    def save_record(vehicle_count, current_traffic, predicted_traffic=None):
        """
        Saves a new traffic record to the database.
        """
        now = datetime.datetime.now()
        hour = now.hour
        day = now.weekday() # 0 = Monday
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO traffic_data (hour, day, vehicle_count, current_traffic, predicted_traffic)
            VALUES (?, ?, ?, ?, ?)
        ''', (hour, day, vehicle_count, current_traffic, predicted_traffic))
        
        conn.commit()
        conn.close()

    @staticmethod
    def get_all_records_df():
        """
        Returns all traffic records as a Pandas DataFrame,
        matching the previous CSV format requirements for model and analytics.
        """
        conn = get_db_connection()
        df = pd.read_sql_query("SELECT * FROM traffic_data", conn)
        conn.close()
        
        if df.empty:
            return pd.DataFrame(columns=['hour', 'day_of_week', 'traffic_level'])
            
        # Map string traffic levels to integers for the model/analytics
        level_map = {"Low": 0, "Medium": 1, "High": 2}
        
        # Rename 'day' to 'day_of_week' to match what the model & analytics expect
        df = df.rename(columns={'day': 'day_of_week'})
        
        # Create 'traffic_level' column mapped to integers from 'current_traffic'
        df['traffic_level'] = df['current_traffic'].map(level_map)
        
        return df
