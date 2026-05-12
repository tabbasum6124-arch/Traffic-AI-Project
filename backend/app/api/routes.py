import cv2
import base64
import numpy as np
import os
from flask import Blueprint, request, jsonify, Response
from werkzeug.utils import secure_filename

from app.core.detector import YOLODetector
from app.services.traffic_service import TrafficService
from app.services.prediction_service import PredictionService
from app.services.integration_service import IntegrationService
from app.services.analytics_service import AnalyticsService
from app.services.database_service import DatabaseService
from app.utils.stream_handler import StreamHandler

# ---------------------------------------------------------------------------
# Blueprint & Singleton Detector
# We load the YOLO model ONCE when the server starts (not on every request)
# ---------------------------------------------------------------------------
api_bp = Blueprint("api", __name__)

# Global detector instance (loaded once)
detector = YOLODetector(model_path="yolov8n.pt")

# Global prediction service instance
prediction_service = PredictionService()

# Global integration service (The Brain)
integration_service = IntegrationService(detector, prediction_service)

# Global analytics service
analytics_service = AnalyticsService()

# Global stream for the live streaming endpoint
_active_stream: StreamHandler = None


# ===========================================================================
# ROUTE 1: Health Check
# GET /api/health
# ===========================================================================
@api_bp.route("/health", methods=["GET"])
def health():
    """
    Simple health check endpoint.
    Use this to confirm the server and YOLO model are ready.
    """
    return jsonify({
        "status": "success",
        "message": "Traffic AI backend is running.",
        "yolo_model": "yolov8n.pt"
    }), 200


# ===========================================================================
# ROUTE 2: Analyze a Single Frame (Image Upload)
# POST /api/traffic/analyze-image
# Body: multipart/form-data  →  field name: "image"
# ===========================================================================
@api_bp.route("/traffic/analyze-image", methods=["POST"])
def analyze_image():
    """
    Upload a single image (JPG/PNG) and get vehicle count + traffic level back.
    Great for quick testing in Postman without a live camera.
    """
    if "image" not in request.files:
        return jsonify({"status": "error", "message": "No image file sent. Send file with key 'image'."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"status": "error", "message": "Empty filename. Please select a valid image."}), 400

    # Read image bytes → numpy array → OpenCV frame
    file_bytes = np.frombuffer(file.read(), np.uint8)
    frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)

    if frame is None:
        return jsonify({"status": "error", "message": "Could not decode image. Make sure it is a valid JPG/PNG."}), 400

    # Run YOLO detection + traffic analysis
    result = TrafficService.analyze_frame(detector, frame)
    
    # [Module 6] Log to DB for future training
    DatabaseService.save_record(result["vehicle_count"], result["traffic_level"])

    # Encode annotated frame back to base64 so Postman/frontend can display it
    _, buffer = cv2.imencode(".jpg", result["annotated_frame"])
    annotated_b64 = base64.b64encode(buffer).decode("utf-8")

    return jsonify({
        "status": "success",
        "vehicle_count": result["vehicle_count"],
        "traffic_level": result["traffic_level"],
        "detections": [
            {"label": d["label"], "confidence": round(d["confidence"], 3)}
            for d in result["detections"]
        ],
        "annotated_image_base64": annotated_b64   # paste into https://base64.guru/converter/decode/image
    }), 200


# ===========================================================================
# ROUTE 3: Analyze One Frame from a Video File or IP Camera
# POST /api/traffic/analyze-source
# Body: JSON
#   {
#     "source_type": "video" | "webcam" | "ip_camera",
#     "source_path": "C:/videos/traffic.mp4"   ← only needed for video/ip_camera
#   }
# ===========================================================================
@api_bp.route("/traffic/analyze-source", methods=["POST"])
def analyze_source():
    """
    Give a source (video file path, IP camera URL, or 'webcam'),
    and get one analyzed frame back with vehicle count + traffic level.
    """
    data = request.get_json()
    if not data:
        return jsonify({"status": "error", "message": "Send JSON body with 'source_type' field."}), 400

    source_type = data.get("source_type", "webcam")
    source_path = data.get("source_path", None)

    try:
        with StreamHandler(source_type, source_path) as stream:
            success, frame = stream.read_frame()

        if not success or frame is None:
            return jsonify({"status": "error", "message": "Could not read a frame from the given source."}), 500

        result = TrafficService.analyze_frame(detector, frame)
        
        # [Module 6] Log to DB
        DatabaseService.save_record(result["vehicle_count"], result["traffic_level"])

        _, buffer = cv2.imencode(".jpg", result["annotated_frame"])
        annotated_b64 = base64.b64encode(buffer).decode("utf-8")

        return jsonify({
            "status": "success",
            "source_type": source_type,
            "vehicle_count": result["vehicle_count"],
            "traffic_level": result["traffic_level"],
            "detections": [
                {"label": d["label"], "confidence": round(d["confidence"], 3)}
                for d in result["detections"]
            ],
            "annotated_image_base64": annotated_b64
        }), 200

    except (ValueError, ConnectionError) as e:
        return jsonify({"status": "error", "message": str(e)}), 400
    except Exception as e:
        return jsonify({"status": "error", "message": f"Unexpected error: {str(e)}"}), 500


# ===========================================================================
# ROUTE 4: Live MJPEG Stream
# GET /api/traffic/stream?source_type=webcam
# GET /api/traffic/stream?source_type=video&source_path=C:/videos/traffic.mp4
# GET /api/traffic/stream?source_type=ip_camera&source_path=http://192.168.x.x:8080/video
#
# Open this URL directly in any browser to see live annotated stream.
# ===========================================================================
def _generate_frames(source_type, source_path):
    """Generator that yields MJPEG frames continuously."""
    stream = StreamHandler(source_type, source_path)
    stream.open()

    try:
        while stream.is_opened():
            success, frame = stream.read_frame()
            if not success:
                break

            result = TrafficService.analyze_frame(detector, frame)
            annotated = result["annotated_frame"]

            # Encode frame as JPEG
            _, buffer = cv2.imencode(".jpg", annotated)
            frame_bytes = buffer.tobytes()

            # Yield as multipart response (MJPEG format)
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n"
                + frame_bytes +
                b"\r\n"
            )
    finally:
        stream.release()


@api_bp.route("/traffic/stream", methods=["GET"])
def live_stream():
    """
    Live annotated video stream.
    Open in browser or use an <img> tag in the frontend.
    Query params:
        source_type  → webcam | video | ip_camera
        source_path  → path or URL (not needed for webcam)
    """
    source_type = request.args.get("source_type", "webcam")
    source_path = request.args.get("source_path", None)

    try:
        return Response(
            _generate_frames(source_type, source_path),
            mimetype="multipart/x-mixed-replace; boundary=frame"
        )
    except (ValueError, ConnectionError) as e:
        return jsonify({"status": "error", "message": str(e)}), 400


# ===========================================================================
# ROUTE 5: Get Traffic Summary (latest stats only, no image)
# POST /api/traffic/summary
# Body: JSON  →  same as analyze-source
# ===========================================================================
@api_bp.route("/traffic/summary", methods=["POST"])
def traffic_summary():
    """
    Same as analyze-source but returns only the count and traffic level (no image).
    Lightweight — perfect for mobile apps / dashboards polling frequently.
    """
    data = request.get_json()
    if not data:
        return jsonify({"status": "error", "message": "Send JSON body with 'source_type'."}), 400

    source_type = data.get("source_type", "webcam")
    source_path = data.get("source_path", None)

    try:
        with StreamHandler(source_type, source_path) as stream:
            success, frame = stream.read_frame()

        if not success or frame is None:
            return jsonify({"status": "error", "message": "Could not read frame from source."}), 500

        result = TrafficService.analyze_frame(detector, frame)
        
        # [Module 6] Log to DB
        DatabaseService.save_record(result["vehicle_count"], result["traffic_level"])

        return jsonify({
            "status": "success",
            "vehicle_count": result["vehicle_count"],
            "traffic_level": result["traffic_level"],
            "vehicle_breakdown": _count_by_type(result["detections"])
        }), 200

    except (ValueError, ConnectionError) as e:
        return jsonify({"status": "error", "message": str(e)}), 400
    except Exception as e:
        return jsonify({"status": "error", "message": f"Unexpected error: {str(e)}"}), 500


# ===========================================================================
# ROUTE 6: Predict Future Traffic
# POST /api/traffic/predict
# Body: JSON
#   {
#     "hour": 18,
#     "day": "Monday"
#   }
# ===========================================================================
@api_bp.route("/traffic/predict", methods=["POST"])
def predict_traffic():
    """
    Predicts traffic level based on historical patterns.
    """
    data = request.get_json()
    if not data:
        return jsonify({"status": "error", "message": "Send JSON body with 'hour' and 'day'."}), 400

    hour = data.get("hour")
    day = data.get("day", "Monday")

    if hour is None:
        import datetime
        hour = datetime.datetime.now().hour

    prediction = prediction_service.get_prediction(hour, day)

    return jsonify({
        "status": "success",
        "input": {
            "hour": hour,
            "day": day
        },
        "predicted_level": prediction
    }), 200

# ===========================================================================
# ROUTE 7: Train Model
# POST /api/traffic/train
# ===========================================================================
@api_bp.route("/traffic/train", methods=["POST"])
def train_model():
    """
    Manually trigger model training using current CSV data.
    """
    success = prediction_service.train()
    if success:
        return jsonify({"status": "success", "message": "Model trained successfully."}), 200
    else:
        return jsonify({"status": "error", "message": "Training failed. Check data file."}), 500


# ===========================================================================
# ROUTE 8: Integrated Traffic Status (The Brain)
# POST /api/traffic/status
# Body: JSON { "source_type": "webcam" }
# ===========================================================================
@api_bp.route("/traffic/status", methods=["POST"])
def get_integrated_status():
    """
    Returns BOTH Current Detection and Future Prediction in one call.
    Main endpoint for App Dashboard.
    """
    data = request.get_json() or {}
    source_type = data.get("source_type", "webcam")
    source_path = data.get("source_path", None)

    result = integration_service.get_full_traffic_status(source_type, source_path)
    return jsonify(result), 200

# ===========================================================================
# ROUTE 8.5: Integrated Traffic Status via Upload (The Brain)
# POST /api/traffic/status-upload
# Body: multipart/form-data with 'file'
# ===========================================================================
@api_bp.route("/traffic/status-upload", methods=["POST"])
def get_integrated_status_upload():
    """
    Same as /status, but accepts an uploaded image/video from the mobile app.
    """
    if "file" not in request.files:
        return jsonify({"status": "error", "message": "No file part in request."}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"status": "error", "message": "No file selected."}), 400

    filename = secure_filename(file.filename)
    # Use absolute path to ensure correct file reading and saving
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data_dir = os.path.join(base_dir, "data")
    os.makedirs(data_dir, exist_ok=True)
    
    filepath = os.path.join(data_dir, filename)
    file.save(filepath)

    source_type = "video" if filename.lower().endswith(('.mp4', '.avi', '.mov', '.mkv')) else "image"
    
    # Get status using the saved file
    result = integration_service.get_full_traffic_status(source_type, filepath)
    
    # Cleanup file after analysis to save space
    try:
        os.remove(filepath)
    except Exception as e:
        print(f"Cleanup error: {e}")

    return jsonify(result), 200


# ===========================================================================
# ROUTE 9: Traffic Analytics Graphs
# GET /api/traffic/analytics
# ===========================================================================
@api_bp.route("/traffic/analytics", methods=["GET"])
def get_analytics():
    """
    Returns Base64 encoded charts (Hourly and Daily trends) generated from CSV data.
    """
    try:
        graphs = analytics_service.get_analytics_graphs()
        if not graphs["hourly_trend_base64"]:
            return jsonify({"status": "error", "message": "Not enough data to generate analytics. Please detect traffic first."}), 404
            
        return jsonify({
            "status": "success",
            "graphs": graphs
        }), 200
    except Exception as e:
        return jsonify({"status": "error", "message": f"Error generating analytics: {str(e)}"}), 500


def _count_by_type(detections):
    """Helper: count vehicles broken down by type (car, bus, truck, motorcycle)."""
    breakdown = {"car": 0, "motorcycle": 0, "bus": 0, "truck": 0}
    for d in detections:
        label = d.get("label", "").lower()
        if label in breakdown:
            breakdown[label] += 1
    return breakdown
