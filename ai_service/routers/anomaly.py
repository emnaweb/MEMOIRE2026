from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.anomaly_service import detect_anomaly, train_model

router = APIRouter()

class MeasureInput(BaseModel):
    consumption : float
    voltage     : float = 220.0
    current     : float = 0.0
    powerFactor : float = 1.0

@router.post("/detect")
def detect(data: MeasureInput):
    """Détecte si une mesure est une anomalie."""
    try:
        result = detect_anomaly(
            data.consumption,
            data.voltage,
            data.current,
            data.powerFactor
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/train")
def train():
    """Entraîne le modèle sur les données MongoDB."""
    try:
        _, message = train_model()
        return {"status": "success", "message": message}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))