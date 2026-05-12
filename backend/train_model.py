from app.core.predictor import TrafficPredictor
import os

if __name__ == "__main__":
    print("--- Traffic Model Training Utility ---")
    predictor = TrafficPredictor()
    
    success = predictor.train_model()
    
    if success:
        print("Success: Model trained and saved.")
    else:
        print("Error: Could not train model. Check if 'backend/data/traffic_data.csv' exists and has data.")
