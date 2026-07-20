# ============================================================
# Energy AI — FastAPI Service IA
# Port : 8000
# Modules : Anomalie, Prediction, Assistant NLP
# ============================================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import anomaly, prediction, assistant

app = FastAPI(
    title="Energy AI — Service IA",
    description="Micro-service IA : détection anomalies, prédiction, assistant NLP",
    version="1.0.0"
)

# CORS — autoriser le frontend React et le backend Node.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(anomaly.router,    prefix="/api/ai/anomaly",     tags=["Anomalie"])
app.include_router(prediction.router, prefix="/api/ai/prediction",  tags=["Prediction"])
app.include_router(assistant.router,  prefix="/api/ai/assistant",   tags=["Assistant"])

@app.get("/")
def root():
    return {
        "service": "Energy AI — FastAPI",
        "status": "running",
        "modules": ["anomaly", "prediction", "assistant"]
    }

@app.get("/health")
def health():
    return {"status": "ok"}