import numpy as np
import pickle
import os
from sklearn.ensemble import IsolationForest
from database.mongo import get_energy_collection

MODEL_PATH = "models/anomaly_model.pkl"

def train_model():
    """Entraîne le modèle Isolation Forest sur les données MongoDB."""
    collection = get_energy_collection()

    # Récupère les 500 derniers enregistrements
    data = list(collection.find(
        {},
        {"consumption": 1, "voltage": 1, "current": 1, "powerFactor": 1}
    ).sort("createdAt", -1).limit(500))

    if len(data) < 10:
        return None, "Pas assez de données pour entraîner le modèle (minimum 10)"

    # Prépare les features
    X = np.array([
        [
            d.get("consumption", 0),
            d.get("voltage", 220),
            d.get("current", 0),
            d.get("powerFactor", 1)
        ]
        for d in data
    ])

    # Entraîne Isolation Forest
    model = IsolationForest(
        n_estimators=100,
        contamination=0.1,   # 10% de données considérées comme anomalies
        random_state=42
    )
    model.fit(X)

    # Sauvegarde le modèle
    os.makedirs("models", exist_ok=True)
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)

    return model, f"Modèle entraîné sur {len(data)} enregistrements"

def load_model():
    """Charge le modèle sauvegardé ou en entraîne un nouveau."""
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            return pickle.load(f)
    model, _ = train_model()
    return model

def detect_anomaly(consumption, voltage, current, power_factor):
    """Détecte si une mesure est une anomalie."""
    model = load_model()

    if model is None:
        return {
            "isAnomaly": False,
            "score": 0,
            "severity": "unknown",
            "message": "Modèle non disponible — données insuffisantes"
        }

    X = np.array([[consumption, voltage, current, power_factor]])

    prediction = model.predict(X)[0]       # 1 = normal, -1 = anomalie
    score      = model.score_samples(X)[0] # plus négatif = plus anormal

    is_anomaly = prediction == -1

    # Sévérité basée sur le score
    if score < -0.6:
        severity = "critical"
    elif score < -0.4:
        severity = "warning"
    else:
        severity = "normal"

    return {
        "isAnomaly"  : bool(is_anomaly),
        "score"      : round(float(score), 4),
        "severity"   : severity,
        "consumption": consumption,
        "message"    : "Anomalie détectée" if is_anomaly else "Consommation normale"
    }