from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime
import logging

from model import generate_response


# -----------------------------
# Logging Configuration
# -----------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("persona-chat-ai")


# -----------------------------
# FastAPI App
# -----------------------------

app = FastAPI(
    title="Persona Chat AI API",
    description="AI chatbot with personality traits (Rishi, Woman, Teacher, GenZ)",
    version="1.0.0"
)


# -----------------------------
# CORS Configuration
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Request Model
# -----------------------------

class ChatRequest(BaseModel):

    message: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="User message"
    )

    personality: str = Field(
        ...,
        description="Chatbot personality"
    )


# -----------------------------
# Response Model
# -----------------------------

class ChatResponse(BaseModel):

    response: str
    personality: str
    timestamp: str


# -----------------------------
# Health Endpoint
# -----------------------------

@app.get("/health")
def health_check():

    return {
        "status": "ok",
        "service": "persona-chat-ai",
        "timestamp": str(datetime.utcnow())
    }


# -----------------------------
# Root Endpoint
# -----------------------------

@app.get("/")
def root():

    return {
        "message": "Persona Chat AI API is running",
        "documentation": "/docs",
        "health": "/health"
    }


# -----------------------------
# Chat Endpoint
# -----------------------------

@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):

    try:

        user_message = req.message.strip()
        personality = req.personality.strip()

        logger.info(f"Incoming message: {user_message}")
        logger.info(f"Personality selected: {personality}")

        reply = generate_response(user_message, personality)

        response = ChatResponse(
            response=reply,
            personality=personality,
            timestamp=str(datetime.utcnow())
        )

        return response

    except Exception as error:

        logger.error(f"Chat generation error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Failed to generate chatbot response"
        )