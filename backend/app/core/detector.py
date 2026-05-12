import cv2
from ultralytics import YOLO

class YOLODetector:
    def __init__(self, model_path="yolov8n.pt"):
        # Load the YOLOv8 model (Nano version is faster for real-time)
        self.model = YOLO(model_path)
        
        # YOLOv8 COCO classes for vehicles:
        # 2: car, 3: motorcycle, 5: bus, 7: truck
        self.target_classes = [2, 3, 5, 7]
        
    def detect_vehicles(self, frame):
        """
        Detects vehicles in a given frame.
        Returns the bounding boxes, confidence scores, class IDs, and the annotated frame.
        """
        # Run inference
        results = self.model(frame, classes=self.target_classes, verbose=False)
        
        detections = []
        annotated_frame = frame.copy()
        
        if len(results) > 0:
            result = results[0]
            annotated_frame = result.plot() # Draw bounding boxes automatically
            
            # Extract detection info
            boxes = result.boxes
            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = box.conf[0].item()
                cls_id = int(box.cls[0].item())
                
                label = self.model.names[cls_id]
                
                detections.append({
                    "box": [x1, y1, x2, y2],
                    "confidence": conf,
                    "class_id": cls_id,
                    "label": label
                })
                
        return detections, annotated_frame
