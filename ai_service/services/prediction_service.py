import numpy as np
import pickle
import os
from sklearn.linear_model import LinearRegression
from database.mongo import get_energy_collection
from datetime import datetime, timedelta

MODEL_PATH = "models/prediction_model.pkl"

def get_historical_data(days=7):
    """Récupère les données des N derniers jours."""
    collection = get_energy_collection()
    since = datetime.utcnow() - timedelta(days=days)

    data = list(collection.find(
        {"createdAt": {"$gte": since}},
        {"consumption": 1, "createdAt": 1}
    ).sort("createdAt", 1))

    return data

def train_prediction_model():
    """Entraîne un modèle de régression sur l'historique."""
    data = get_historical_data()

    if len(data) < 5:
        return None, "Pas assez de données historiques"

    X = np.array(range(len(data))).reshape(-1, 1)
    Y = np.array([d.get("consumption", 0) for d in data])

    model = LinearRegression()
    model.fit(X, Y)

    os.makedirs("models", exist_ok=True)
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)

    return model, f"Modèle entraîné sur {len(data)} points"

def predict_consumption(horizon=24):
    """Prédit la consommation pour les prochaines N heures."""
    # Charge ou entraîne le modèle
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            model = pickle.load(f)
    else:
        model, msg = train_prediction_model()
        if model is None:
            return {"error": msg, "predictions": []}

    # Données actuelles
    data = get_historical_data(days=7)
    n    = len(data)

    # Prédit les prochaines heures
    future_X       = np.array(range(n, n + horizon)).reshape(-1, 1)
    predictions    = model.predict(future_X).tolist()
    predictions    = [max(0, round(p, 2)) for p in predictions]

    # Calcule les stats
    avg_current    = np.mean([d.get("consumption", 0) for d in data[-24:]]) if data else 0
    next_hour      = predictions[0] if predictions else 0
    next_day_total = sum(predictions[:24]) if len(predictions) >= 24 else sum(predictions)

    return {
        "predictions"   : predictions,
        "horizon_hours" : horizon,
        "nextHour"      : round(next_hour, 2),
        "nextDayTotal"  : round(next_day_total, 2),
        "currentAvg"    : round(float(avg_current), 2),
        "trend"         : "hausse" if next_hour > avg_current else "baisse"
    }