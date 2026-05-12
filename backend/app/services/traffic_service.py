class TrafficService:
    @staticmethod
    def get_traffic_level(vehicle_count):
        """
        Determines the traffic level based on the number of vehicles.
        0-10: Low
        11-30: Medium
        30+: High
        """
        if vehicle_count <= 10:
            return "Low"
        elif vehicle_count <= 30:
            return "Medium"
        else:
            return "High"
            
    @staticmethod
    def analyze_frame(detector, frame):
        """
        Analyzes a single frame using the detector, counts vehicles, and determines traffic level.
        """
        detections, annotated_frame = detector.detect_vehicles(frame)
        
        vehicle_count = len(detections)
        traffic_level = TrafficService.get_traffic_level(vehicle_count)
        
        # Add a custom overlay for total count and traffic level
        import cv2
        overlay_text = f"Count: {vehicle_count} | Traffic: {traffic_level}"
        
        # Draw background rectangle for text
        cv2.rectangle(annotated_frame, (10, 10), (450, 50), (0, 0, 0), -1)
        
        # Add text
        color = (0, 255, 0) if traffic_level == "Low" else (0, 165, 255) if traffic_level == "Medium" else (0, 0, 255)
        cv2.putText(annotated_frame, overlay_text, (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2)
        
        return {
            "vehicle_count": vehicle_count,
            "traffic_level": traffic_level,
            "detections": detections,
            "annotated_frame": annotated_frame
        }
