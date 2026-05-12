import cv2

class StreamHandler:
    """
    Handles different video/camera input sources.
    Supports: Laptop Webcam, IP Camera, Recorded Video file
    """

    # Source type constants
    SOURCE_WEBCAM = "webcam"
    SOURCE_VIDEO = "video"
    SOURCE_IP_CAMERA = "ip_camera"
    SOURCE_IMAGE = "image"

    def __init__(self, source_type: str, source_path=None):
        """
        source_type: "webcam" | "video" | "ip_camera" | "image"
        source_path:
            - webcam     → None or 0 (device index)
            - video      → absolute path to .mp4 file, e.g. "C:/videos/traffic.mp4"
            - ip_camera  → RTSP/HTTP URL, e.g. "http://192.168.1.5:8080/video"
            - image      → absolute path to .jpg/.png file
        """
        self.source_type = source_type
        self.source_path = source_path
        self.cap = None
        self.image_frame = None
        self.image_read = False

    def open(self):
        """Opens the video capture source."""
        if self.source_type == self.SOURCE_WEBCAM:
            # 0 = first laptop camera
            self.cap = cv2.VideoCapture(0)

        elif self.source_type == self.SOURCE_VIDEO:
            if not self.source_path:
                raise ValueError("source_path is required for video source. Provide full path to the .mp4 file.")
            self.cap = cv2.VideoCapture(self.source_path)

        elif self.source_type == self.SOURCE_IP_CAMERA:
            if not self.source_path:
                raise ValueError("source_path is required for IP camera. Provide the IP webcam URL.")
            self.cap = cv2.VideoCapture(self.source_path)
            
        elif self.source_type == self.SOURCE_IMAGE:
            if not self.source_path:
                raise ValueError("source_path is required for image source. Provide full path to the image file.")
            self.image_frame = cv2.imread(self.source_path)
            if self.image_frame is None:
                raise ConnectionError(f"Could not read image from {self.source_path}")
            return self

        else:
            raise ValueError(f"Invalid source_type '{self.source_type}'. Use 'webcam', 'video', 'ip_camera', or 'image'.")

        if not self.cap.isOpened():
            raise ConnectionError(f"Could not open video source: {self.source_type} → {self.source_path}")

        return self

    def read_frame(self):
        """Reads a single frame from the source. Returns (success, frame)."""
        if self.source_type == self.SOURCE_IMAGE:
            if not self.image_read and self.image_frame is not None:
                self.image_read = True
                return True, self.image_frame
            return False, None
            
        if self.cap is None:
            raise RuntimeError("Stream is not opened. Call open() first.")
        return self.cap.read()

    def release(self):
        """Releases the video capture resource."""
        if self.cap:
            self.cap.release()
            self.cap = None

    def is_opened(self):
        """Returns True if the stream is still active."""
        return self.cap is not None and self.cap.isOpened()

    def __enter__(self):
        return self.open()

    def __exit__(self, exc_type, exc_val, exc_tb):
        self.release()
