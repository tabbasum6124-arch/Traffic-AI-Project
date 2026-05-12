import pandas as pd
from app.core.database import get_db_connection

def migrate_data():
    csv_path = 'data/traffic_data.csv'
    try:
        df = pd.read_csv(csv_path)
    except Exception as e:
        print(f"Could not read CSV: {e}")
        return

    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Map int levels back to strings for the DB schema
    level_map = {0: "Low", 1: "Medium", 2: "High"}
    
    count = 0
    for index, row in df.iterrows():
        hour = int(row['hour'])
        day = int(row['day_of_week'])
        traffic_level_int = int(row['traffic_level'])
        
        current_traffic = level_map.get(traffic_level_int, "Unknown")
        
        # Vehicle count and predicted_traffic were not stored in CSV, so we leave them null or default
        # Assuming 0 vehicle count for imported historical data
        cursor.execute('''
            INSERT INTO traffic_data (hour, day, vehicle_count, current_traffic, predicted_traffic)
            VALUES (?, ?, ?, ?, ?)
        ''', (hour, day, 0, current_traffic, None))
        count += 1
        
    conn.commit()
    conn.close()
    print(f"Migrated {count} records from CSV to SQLite.")

if __name__ == '__main__':
    migrate_data()
