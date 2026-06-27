from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from groq import Groq
from app.core.config import settings

router = APIRouter()

SYSTEM_PROMPT = (
    "You are MissionPilot Copilot, an AI assistant embedded in an NGO program "
    "intelligence platform. You help users understand program data across schools, "
    "districts, grants, and evidence records. Be concise and practical. "
    "Keep responses under 200 words unless a detailed breakdown is requested."
)

# llama-3.3-70b is Groq's best free model; fall back to smaller ones on rate limit
MODELS = [
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "gemma2-9b-it",
]


class ChatMessage(BaseModel):
    role: str    # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]


class ChatResponse(BaseModel):
    reply: str


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY not configured")

    client = Groq(api_key=settings.GROQ_API_KEY)

    # Build message list with system prompt prepended
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for m in req.messages:
        messages.append({
            "role": "user" if m.role == "user" else "assistant",
            "content": m.content,
        })

    last_error = None

    for model in MODELS:
        try:
            completion = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=0.7,
                max_tokens=1024,
            )
            return ChatResponse(reply=completion.choices[0].message.content)
        except Exception as e:
            err = str(e)
            if "429" in err or "rate" in err.lower() or "quota" in err.lower():
                last_error = err
                continue
            raise HTTPException(status_code=500, detail=err)

    raise HTTPException(
        status_code=429,
        detail=f"Rate limited on all models. Try again in a moment. ({last_error})",
    )
