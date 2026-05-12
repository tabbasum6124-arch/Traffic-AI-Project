import pandas as pd
import joblib
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder

class TrafficPredictor:
    def __init__(self, model_path="backend/data/traffic_model.pkl", data_path="backend/data/traffic_data.csv"):
        # Absolute paths for reliability
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.model_path = os.path.join(base_dir, "data", "traffic_model.pkl")
        self.data_path = os.path.join(base_dir, "data", "traffic_data.csv")
        self.model = None
        
        # Load model if exists
        self.load_model()

    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
            print("Model loaded successfully.")
        else:
            print("Model not found. Training needed.")

    def train_model(self):
        from app.services.database_service import DatabaseService
        df = DatabaseService.get_all_records_df()
        
        if df.empty:
            print("Database is empty.")
            return False

        # Features: hour, day_of_week
        # Target: traffic_level
        X = df[['hour', 'day_of_week']]
        y = df['traffic_level']

        # Train Random Forest
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model.fit(X, y)

        # Save model
        joblib.dump(self.model, self.model_path)
        print(f"Model trained and saved to {self.model_path}")
        return True

    def predict(self, hour, day_of_week):
        """
        Predicts traffic level.
        day_of_week: 0 (Mon) to 6 (Sun)
        """
        if self.model is None:
            # Try training if model missing
            if not self.train_model():
                return None

        prediction = self.model.predict([[hour, day_of_week]])
        return int(prediction[0])

    @staticmethod
    def day_to_int(day_name):
        days = {
            "monday": 0, "tuesday": 1, "wednesday": 2, 
            "thursday": 3, "friday": 4, "saturday": 5, "sunday": 6
        }
        return days.get(day_name.lower(), 0)
