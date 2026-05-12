from app.core.predictor import TrafficPredictor

class PredictionService:
    def __init__(self):
        self.predictor = TrafficPredictor()
        
    def get_prediction(self, hour, day_name):
        """
        Takes human readable day and hour, returns predicted level.
        """
        day_int = TrafficPredictor.day_to_int(day_name)
        predicted_id = self.predictor.predict(hour, day_int)
        
        if predicted_id is None:
            return "Error: Model not ready"
            
        # Map back to human labels
        levels = {0: "Low", 1: "Medium", 2: "High"}
        return levels.get(predicted_id, "Unknown")

    def train(self):
        return self.predictor.train_model()
