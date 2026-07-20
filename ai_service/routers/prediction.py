from fastapi import APIRouter, HTTPException
from services.prediction_service import predict_consumption, train_prediction_model

router = APIRouter()

@router.get("/")
def get_prediction(horizon: int = 24):
    """Retourne les prédictions de consommation."""
    try:
        result = predict_consumption(horizon=horizon)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/train")
def train():
    """Entraîne le modèle de prédiction."""
    try:
        _, message = train_prediction_model()
        return {"status": "success", "message": message}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))