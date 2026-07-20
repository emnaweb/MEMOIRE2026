from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.assistant_service import ask_assistant

router = APIRouter()

class ChatInput(BaseModel):
    question: str

@router.post("/chat")
def chat(data: ChatInput):
    """Répond à une question sur les données énergétiques."""
    if not data.question.strip():
        raise HTTPException(status_code=400, detail="Question vide")
    try:
        answer = ask_assistant(data.question)
        return {
            "question": data.question,
            "answer"  : answer,
            "source"  : "Energy AI Assistant"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/suggestions")
def get_suggestions():
    """Retourne des questions suggérées."""
    return {
        "suggestions": [
            "Pourquoi ma consommation est-elle élevée ?",
            "Y a-t-il des anomalies dans mes données ?",
            "Quelle sera ma consommation demain ?",
            "Comment réduire ma facture énergétique ?",
            "Quel est le statut actuel du système ?"
        ]
    }