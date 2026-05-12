import datetime
from app.services.traffic_service import TrafficService
from app.services.prediction_service import PredictionService
from app.services.decision_service import DecisionService
from app.services.database_service import DatabaseService
from app.utils.stream_handler import StreamHandler

class IntegrationService:
    def __init__(self, detector, prediction_service):
        self.detector = detector
        self.prediction_service = prediction_service

    def get_full_traffic_status(self, source_type, source_path=None):
        """
        Combines Real-time Detection, Future Prediction, and Actionable Decisions.
        """
        now = datetime.datetime.now()
        hour = now.hour
        day_name = now.strftime("%A")
        
        # 1. Get Future Prediction (Module 2) - do this first to save in DB
        predicted_level_str = self.prediction_service.get_prediction(hour, day_name)

        # 2. Get Current Traffic (Module 1)
        current_status = None
        current_level_str = "Unknown"
        try:
            with StreamHandler(source_type, source_path) as stream:
                success, frame = stream.read_frame()
                if success and frame is not None:
                    analysis = TrafficService.analyze_frame(self.detector, frame)
                    
                    current_level_str = analysis["traffic_level"]
                    
                    # Save to DB instead of CSV
                    DatabaseService.save_record(
                        vehicle_count=analysis["vehicle_count"],
                        current_traffic=current_level_str,
                        predicted_traffic=predicted_level_str
                    )
                    
                    current_status = {
                        "vehicle_count": analysis["vehicle_count"],
                        "traffic_level": current_level_str,
                        "vehicle_breakdown": self._count_by_type(analysis["detections"])
                    }
        except Exception as e:
            print(f"Integration Error (Module 1): {e}")

        # 3. Get Decision / Suggestion (Module 5)
        suggestion = DecisionService.generate_suggestion(current_level_str, predicted_level_str)
        
        # 4. Combine Results
        return {
            "status": "success",
            "timestamp": now.isoformat(),
            "suggestion": suggestion,
            "current": current_status or {"error": "Could not capture frame"},
            "prediction": {
                "predicted_level": predicted_level_str,
                "input_time": hour,
                "input_day": day_name
            }
        }

    def _count_by_type(self, detections):
        breakdown = {"car": 0, "motorcycle": 0, "bus": 0, "truck": 0}
        for d in detections:
            label = d.get("label", "").lower()
            if label in breakdown:
                breakdown[label] += 1
        return breakdown
