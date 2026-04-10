# AI vs Human Text Detector — Deployment Guide

## Structure
```
project/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── lstm_classifier_state.pth   ← copy your model here
│   └── lstm_classifier.pth         ← copy your model here
└── frontend/
    └── src/
        └── App.jsx
```

---

## 1. Backend (FastAPI)

```bash
cd backend

# Copy your model files here
cp /path/to/lstm_classifier_state.pth .
cp /path/to/lstm_classifier.pth .

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

API will be available at: http://localhost:8000
- `POST /predict` — body: `{ "text": "..." }` → `{ "label": "AI"|"Human", "confidence": 99.5 }`
- `GET /health` — health check

---

## 2. Frontend (React)

```bash
# Create a Vite React project
npm create vite@latest frontend -- --template react
cd frontend

# Replace src/App.jsx with the provided file
# Then start:
npm install
npm run dev
```

The app will be at: http://localhost:5173

---

## Notes
- The `API_URL` in `App.jsx` is set to `http://localhost:8000`. Change it if you deploy the backend elsewhere.
- The model uses `BertTokenizer` (`bert-base-uncased`) — it will be auto-downloaded on first run.
- Place both `.pth` files in the **backend** folder. The server tries `lstm_classifier_state.pth` first.