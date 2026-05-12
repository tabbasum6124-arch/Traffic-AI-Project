# 🚦 Traffic AI Backend — Module 1: Traffic Detection API

**Project:** AI Powered Traffic Congestion Control System  
**Student:** Ayesha Tabbasum | BSCS-22-06 | BZU Multan  
**Module:** Traffic Detection using YOLOv8 + Flask

---

## 📁 Project Folder Structure

```
backend/
├── run.py                          ← Server start karo yahan se
├── requirements.txt                ← All Python dependencies
└── app/
    ├── __init__.py                 ← Flask app setup
    ├── api/
    │   ├── __init__.py
    │   └── routes.py               ← Saare API endpoints yahan hain
    ├── core/
    │   ├── __init__.py
    │   └── detector.py             ← YOLOv8 model logic
    ├── services/
    │   ├── __init__.py
    │   └── traffic_service.py      ← Vehicle count + traffic level logic
    └── utils/
        ├── __init__.py
        └── stream_handler.py       ← Camera/video source handler
```

---

## ⚙️ Setup Guide (Step by Step)

### Step 1: Python Install karo
Python 3.10 ya 3.11 chahiye. Check karo:
```bash
python --version
```

### Step 2: Virtual Environment banao (Recommended)
```bash
cd "C:\Users\Sultan Ahmad\Desktop\Traffic-AI-Project\backend"
python -m venv venv
venv\Scripts\activate
```

### Step 3: Dependencies install karo
```bash
pip install -r requirements.txt
```
> ⚠️ `ultralytics` install hone pe automatically `yolov8n.pt` model download ho jata hai first run pe. Internet chahiye pehli baar.

### Step 4: Server start karo
```bash
python run.py
```
Agar sab theek hai toh yeh dikhega:
```
* Running on http://0.0.0.0:5000
```

---

## 🔌 API Endpoints — Complete Reference

Base URL: `http://localhost:5000`

---

### ✅ 1. Health Check
Confirm karo ke server chal raha hai.

| Field | Value |
|-------|-------|
| Method | `GET` |
| URL | `http://localhost:5000/api/health` |
| Body | None |

**Postman mein kaise test karein:**
1. Postman kholo → New Request
2. Method: `GET`
3. URL: `http://localhost:5000/api/health`
4. Click **Send**

**Expected Response:**
```json
{
    "status": "success",
    "message": "Traffic AI backend is running.",
    "yolo_model": "yolov8n.pt"
}
```

---

### 🖼️ 2. Analyze Image (Single Photo Upload)
Ek image upload karo, YOLO se vehicles detect ho kar count aur traffic level milega.

| Field | Value |
|-------|-------|
| Method | `POST` |
| URL | `http://localhost:5000/api/traffic/analyze-image` |
| Body Type | `form-data` |
| Body Key | `image` (type = File) |

**Postman mein kaise test karein:**
1. Method: `POST`
2. URL: `http://localhost:5000/api/traffic/analyze-image`
3. Click **Body** tab → Select **form-data**
4. Key mein type karo: `image` → Type dropdown se **File** select karo
5. Value mein koi traffic image select karo (JPG ya PNG)
6. Click **Send**

**Expected Response:**
```json
{
    "status": "success",
    "vehicle_count": 8,
    "traffic_level": "Low",
    "detections": [
        {"label": "car", "confidence": 0.921},
        {"label": "motorcycle", "confidence": 0.874},
        {"label": "bus", "confidence": 0.812}
    ],
    "annotated_image_base64": "iVBORw0KGgoAAAANS..."
}
```
> 💡 `annotated_image_base64` value ko copy karo aur https://base64.guru/converter/decode/image pe paste karo — boxes wali image dikhegi!

---

### 📹 3. Analyze Source (Video File / Webcam / IP Camera)
Kisi bhi source se ek frame lo aur analyze karo.

| Field | Value |
|-------|-------|
| Method | `POST` |
| URL | `http://localhost:5000/api/traffic/analyze-source` |
| Body Type | `raw` → `JSON` |

**Request Payload (3 options):**

**Option A — Laptop Webcam:**
```json
{
    "source_type": "webcam"
}
```

**Option B — Video File:**
```json
{
    "source_type": "video",
    "source_path": "C:/Users/Sultan Ahmad/Desktop/traffic.mp4"
}
```

**Option C — Mobile IP Camera:**
```json
{
    "source_type": "ip_camera",
    "source_path": "http://192.168.1.5:8080/video"
}
```
> 💡 Mobile IP Camera ke liye: Phone pe **"IP Webcam"** app (Play Store) install karo → Start server → URL copy karo.

**Postman mein kaise test karein:**
1. Method: `POST`
2. URL: `http://localhost:5000/api/traffic/analyze-source`
3. Click **Body** tab → Select **raw** → Dropdown se **JSON** choose karo
4. Upar diye gaye JSON mein se apna option paste karo
5. Click **Send**

**Expected Response:**
```json
{
    "status": "success",
    "source_type": "video",
    "vehicle_count": 15,
    "traffic_level": "Medium",
    "detections": [
        {"label": "car", "confidence": 0.945},
        {"label": "truck", "confidence": 0.788}
    ],
    "annotated_image_base64": "iVBORw0KGgoAAAANS..."
}
```

---

### 📡 4. Live Video Stream (MJPEG)
Real-time annotated video stream — browser mein seedha khulta hai.

| Field | Value |
|-------|-------|
| Method | `GET` |
| URL | `http://localhost:5000/api/traffic/stream` |
| Params | `source_type`, `source_path` (optional) |

**Browser mein test kaise karein (Easiest):**

**Webcam stream:**
```
http://localhost:5000/api/traffic/stream?source_type=webcam
```

**Video file stream:**
```
http://localhost:5000/api/traffic/stream?source_type=video&source_path=C:/Users/Sultan Ahmad/Desktop/traffic.mp4
```

**IP Camera stream:**
```
http://localhost:5000/api/traffic/stream?source_type=ip_camera&source_path=http://192.168.1.5:8080/video
```

> ⚠️ Yeh URL Postman mein "preview" nahi hota. Browser address bar mein directly paste karo — live video with boxes dikhe ga!

---

### 📊 5. Traffic Summary (Lightweight — No Image)
Sirf count aur level chahiye? Yeh endpoint fast aur lightweight hai — mobile apps ke liye perfect.

| Field | Value |
|-------|-------|
| Method | `POST` |
| URL | `http://localhost:5000/api/traffic/summary` |
| Body Type | `raw` → `JSON` |

**Request Payload:**
```json
{
    "source_type": "webcam"
}
```

**Postman mein test:**
1. Method: `POST`
2. URL: `http://localhost:5000/api/traffic/summary`
3. Body → raw → JSON
4. Payload paste karo
5. Send

**Expected Response:**
```json
{
    "status": "success",
    "vehicle_count": 23,
    "traffic_level": "Medium",
    "vehicle_breakdown": {
        "car": 15,
        "motorcycle": 5,
        "bus": 2,
        "truck": 1
    }
}
```

---

## 🚦 Traffic Level Rules

| Vehicle Count | Traffic Level |
|--------------|---------------|
| 0 – 10       | 🟢 Low        |
| 11 – 30      | 🟡 Medium     |
| 31+          | 🔴 High       |

---

## 🚗 Detected Vehicle Types

| Label | YOLO Class ID |
|-------|--------------|
| Car | 2 |
| Motorcycle | 3 |
| Bus | 5 |
| Truck | 7 |

All other objects (person, animal, etc.) are **automatically ignored**.

---

## ❌ Common Error Responses

```json
{"status": "error", "message": "No image file sent. Send file with key 'image'."}
```
→ Postman mein key name check karo — exactly `image` hona chahiye.

```json
{"status": "error", "message": "Could not open video source: video → C:/path/to/file.mp4"}
```
→ Path galat hai ya file exist nahi karti. Path double check karo.

```json
{"status": "error", "message": "Send JSON body with 'source_type' field."}
```
→ Body type `raw → JSON` nahi select kiya Postman mein.

---

## 🧪 Quick Test Sequence in Postman

Yeh order follow karo for a complete test:

1. `GET /api/health` → Server confirm karo
2. `POST /api/traffic/analyze-image` → Koi traffic image upload karo
3. `POST /api/traffic/analyze-source` → webcam se live frame lo
4. Browser mein `GET /api/traffic/stream?source_type=webcam` → Live stream dekho
5. `POST /api/traffic/summary` → Sirf stats lo

---

## 📦 Postman Collection Import (Manually)

Postman mein yeh sab manually add karne ki zaroorat nahi — Collection import karo:

1. Postman kholo → **Import** button
2. **Raw Text** tab select karo
3. Yeh JSON paste karo:

```json
{
  "info": {"name": "Traffic AI - Module 1", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"},
  "item": [
    {"name": "Health Check", "request": {"method": "GET", "url": "http://localhost:5000/api/health"}},
    {"name": "Analyze Image", "request": {"method": "POST", "url": "http://localhost:5000/api/traffic/analyze-image", "body": {"mode": "formdata", "formdata": [{"key": "image", "type": "file"}]}}},
    {"name": "Analyze Source - Webcam", "request": {"method": "POST", "url": "http://localhost:5000/api/traffic/analyze-source", "header": [{"key": "Content-Type", "value": "application/json"}], "body": {"mode": "raw", "raw": "{\"source_type\": \"webcam\"}"}}},
    {"name": "Analyze Source - Video", "request": {"method": "POST", "url": "http://localhost:5000/api/traffic/analyze-source", "header": [{"key": "Content-Type", "value": "application/json"}], "body": {"mode": "raw", "raw": "{\"source_type\": \"video\", \"source_path\": \"C:/Users/Sultan Ahmad/Desktop/traffic.mp4\"}"}}},
    {"name": "Traffic Summary", "request": {"method": "POST", "url": "http://localhost:5000/api/traffic/summary", "header": [{"key": "Content-Type", "value": "application/json"}], "body": {"mode": "raw", "raw": "{\"source_type\": \"webcam\"}"}}},
    {"name": "Live Stream - Webcam", "request": {"method": "GET", "url": "http://localhost:5000/api/traffic/stream?source_type=webcam"}}
  ]
}
```
4. **Continue** → **Import** → Done! ✅

---

## 🤖 Module 2: Traffic Prediction API (AI Model)
Yeh module past data use kar ke future traffic predict karta hai.

---

### 🔮 6. Predict Future Traffic
Time aur Day batao, model predict karega ke traffic kaisa hoga.

| Field | Value |
|-------|-------|
| Method | `POST` |
| URL | `http://localhost:5000/api/traffic/predict` |
| Body Type | `raw` → `JSON` |

**Request Payload:**
```json
{
    "hour": 18,
    "day": "Monday"
}
```

**Expected Response:**
```json
{
    "status": "success",
    "predicted_level": "High"
}
```

---

### 🎓 7. Train Model
Jab aapka CSV data barh jaye, is API ko call karein model update karne ke liye.

| Field | Value |
|-------|-------|
| Method | `POST` |
| URL | `http://localhost:5000/api/traffic/train` |

---

## 💾 Data Logging
System automatically har detection ka data `backend/data/traffic_data.csv` mein save karta hai takay model mazeed behtar ho sakay.

---

## 🧠 Module 3: Integration & Unified API (The Brain)
Yeh module Detection aur Prediction ko merge kar ke aik complete dashboard response deta hai.

---

### 🚀 8. Integrated Full Status
Ek hi request mein current aur future traffic ka result lo. (Best for App Home Screen).

| Field | Value |
|-------|-------|
| Method | `POST` |
| URL | `http://localhost:5000/api/traffic/status` |
| Body Type | `raw` → `JSON` |

**Request Payload:**
```json
{
    "source_type": "webcam"
}
```

**Postman mein test:**
1. Method: `POST`
2. URL: `http://localhost:5000/api/traffic/status`
3. Body → raw → JSON
4. Payload paste karo
5. Send

**Expected Response:**
```json
{
    "status": "success",
    "timestamp": "2024-04-23T14:30:00",
    "current": {
        "vehicle_count": 25,
        "traffic_level": "Medium",
        "vehicle_breakdown": {
            "car": 18,
            "motorcycle": 4,
            "bus": 2,
            "truck": 1
        }
    },
    "prediction": {
        "predicted_level": "High",
        "input_time": 14,
        "input_day": "Tuesday"
    }
}
```

---

## 📊 Module 6: Data Analytics & Storage
Yeh module historical traffic data store karta hai aur usey analyze karke visual graphs generate karta hai.

---

### 📈 9. Get Traffic Analytics Graphs
Traffic trends (Hourly and Daily) ke graphs hasil karein.

| Field | Value |
|-------|-------|
| Method | `GET` |
| URL | `http://localhost:5000/api/traffic/analytics` |

**Expected Response:**
```json
{
    "status": "success",
    "graphs": {
        "hourly_trend_base64": "data:image/png;base64,...",
        "daily_trend_base64": "data:image/png;base64,..."
    }
}
```

---

## 🛠️ Combined Flow Diagram
1. **User Request** (/status)
2. **Module 1** (YOLO) captures frame and returns Current Level.
3. **Module 6** saves this result to `traffic_data.csv`.
4. **Module 2** (Random Forest) reads current time/day and returns Predicted Level.
5. **Module 5** (Decision Logic) generates an actionable suggestion.
6. **Flask** merges all data and sends JSON response back to user.
7. User can request `/analytics` to get visual graphs of stored data.

---


## 🔗 Technologies Used (Updated)

| Tool | Purpose |
|------|---------|
| Python 3.10+ | Core language |
| Flask 3.0 | API server |
| YOLOv8 | AI vehicle detection |
| Scikit-Learn | Random Forest (Prediction Model) |
| Pandas | Data handling (CSV) |
| Joblib | Model saving/loading |
| **Integration Logic** | **The Brain (Unified Service Layer)** |
