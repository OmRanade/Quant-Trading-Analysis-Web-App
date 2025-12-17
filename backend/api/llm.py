from fastapi import APIRouter, Depends
from core.security import get_current_user
from llm.openrouter import explain_signal

router = APIRouter(prefix="/llm")

@router.post("/insight")
def llm_insight(data: dict, user=Depends(get_current_user)):
    """
    Expects JSON body:
    {
        "prompt": "Explain BTCUSDT price movement"
    }
    """
    prompt = data.get("prompt", "")
    if not prompt:
        return {"response": "Prompt cannot be empty."}
    return {"response": explain_signal(prompt)}
