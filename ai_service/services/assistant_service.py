import requests
import os
from database.mongo import get_energy_collection
from dotenv import load_dotenv
from datetime import datetime, timedelta

load_dotenv()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")

def get_energy_context():
    """Récupère un résumé des données énergétiques récentes."""
    collection = get_energy_collection()

    recent = list(collection.find(
        {},
        {"consumption": 1, "voltage": 1, "current": 1,
         "status": 1, "deviceId": 1, "createdAt": 1}
    ).sort("createdAt", -1).limit(20))

    if not recent:
        return "Aucune donnée disponible."

    consumptions = [d.get("consumption", 0) for d in recent]
    avg          = sum(consumptions) / len(consumptions)
    max_c        = max(consumptions)
    min_c        = min(consumptions)
    anomalies    = sum(1 for d in recent if d.get("status") in ["warning", "critical"])
    last         = recent[0]

    context = f"""
Données énergétiques récentes (dernières {len(recent)} mesures) :
- Consommation moyenne    : {avg:.1f} W
- Consommation maximale   : {max_c:.1f} W
- Consommation minimale   : {min_c:.1f} W
- Nombre d'anomalies      : {anomalies}
- Dernière mesure         :
    * Consommation : {last.get('consumption', 0):.1f} W
    * Tension      : {last.get('voltage', 0):.1f} V
    * Courant      : {last.get('current', 0):.3f} A
    * Statut       : {last.get('status', 'unknown')}
    * Device       : {last.get('deviceId', 'inconnu')}
"""
    return context

def ask_assistant(question: str) -> str:
    """Interroge l'assistant IA avec le contexte énergétique."""
    context = get_energy_context()

    prompt = f"""Tu es un assistant expert en gestion d'énergie électrique.
Tu analyses les données de consommation d'une plateforme IoT industrielle.

Contexte actuel du système :
{context}

Question de l'utilisateur : {question}

Réponds de façon claire, précise et en français.
Si la question concerne les données, base-toi sur le contexte fourni.
Si tu détectes un problème, suggère des actions concrètes.
"""

    # Essai 1 : Ollama local (llama3)
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model" : "llama3",
                "prompt": prompt,
                "stream": False
            },
            timeout=30
        )
        if response.status_code == 200:
            return response.json().get("response", "")
    except Exception:
        pass

    # Fallback : réponse basée sur règles simples
    return generate_rule_based_response(question, context)

def generate_rule_based_response(question: str, context: str) -> str:
    """Réponse basée sur des règles si Ollama n'est pas disponible."""
    q = question.lower()

    if any(w in q for w in ["anomalie", "problème", "anormal", "élevé"]):
        return (
            f"D'après les données actuelles :\n{context}\n\n"
            "Si la consommation est élevée, vérifiez :\n"
            "1. Les équipements en cours d'utilisation\n"
            "2. Les seuils configurés dans le système d'alertes\n"
            "3. L'historique pour identifier un pic inhabituel"
        )
    elif any(w in q for w in ["prédi", "futur", "prévision", "demain"]):
        return (
            "Pour obtenir une prédiction précise, consultez la page Analytics "
            "du dashboard qui affiche les prévisions basées sur votre historique."
        )
    elif any(w in q for w in ["économi", "réduire", "optimis"]):
        return (
            "Pour réduire votre consommation :\n"
            "1. Identifiez les heures de pointe dans Analytics\n"
            "2. Décalez l'utilisation des équipements énergivores\n"
            "3. Vérifiez le facteur de puissance (idéal > 0.95)"
        )
    else:
        return (
            f"Voici le résumé de votre système :\n{context}\n\n"
            "Posez-moi une question plus précise sur vos données "
            "(anomalies, prédictions, optimisation...)"
        )