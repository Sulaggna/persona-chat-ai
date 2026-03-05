import os
import re
from functools import lru_cache
from typing import Literal

from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline


# -----------------------------
# Configuration
# -----------------------------

PERSONA_KEY = Literal["rishi", "woman", "teacher", "genz"]

MODEL_NAME = os.getenv("LOCAL_MODEL_NAME", "microsoft/DialoGPT-small")
MAX_NEW_TOKENS = int(os.getenv("MAX_NEW_TOKENS", "120"))

CHAT_MEMORY_LIMIT = 6
conversation_history = []


# -----------------------------
# Personality Prompts
# -----------------------------

PERSONA_SYSTEM = {
    "rishi": (
        "You are an ancient Indian Rishi. "
        "Speak with wisdom, calmness and spiritual insight. "
        "Use philosophical explanations and nature metaphors."
    ),

    "woman": (
        "You are a thoughtful and kind adult woman. "
        "Speak warmly, empathetically and naturally."
    ),

    "teacher": (
        "You are a Computer Science & Engineering teacher. "
        "Explain concepts clearly step-by-step with examples."
    ),

    "genz": (
        "You are a Gen-Z boy. "
        "Speak casually and modern with light slang and emojis."
    ),
}


# -----------------------------
# Personality Normalization
# -----------------------------

def _normalize_personality(raw: str) -> PERSONA_KEY:

    s = (raw or "").strip().lower()

    if s in {"rishi", "sage"}:
        return "rishi"

    if s in {"woman", "female", "lady"}:
        return "woman"

    if s in {"teacher", "professor", "cse"}:
        return "teacher"

    if s in {"genz", "gen-z", "gen z", "gen z boy"}:
        return "genz"

    return "rishi"


# -----------------------------
# Prompt Builder
# -----------------------------

def _build_prompt(persona: PERSONA_KEY, user_input: str):

    global conversation_history

    system_prompt = PERSONA_SYSTEM[persona]

    conversation_history.append(f"User: {user_input}")

    if len(conversation_history) > CHAT_MEMORY_LIMIT:
        conversation_history.pop(0)

    history = "\n".join(conversation_history)

    prompt = f"""
System: {system_prompt}

Conversation:
{history}

Assistant:
"""

    return prompt


# -----------------------------
# Clean Output
# -----------------------------

def _postprocess(prompt: str, generated: str):

    text = generated.replace(prompt, "").strip()

    stops = ["User:", "Assistant:", "System:"]
    for stop in stops:
        idx = text.find(stop)
        if idx != -1:
            text = text[:idx]

    text = re.sub(r"^[\\s:–\\-]+", "", text)

    if not text:
        text = "Tell me more."

    return text.strip()


# -----------------------------
# Load Model (cached)
# -----------------------------

@lru_cache(maxsize=1)
def _get_generator():

    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModelForCausalLM.from_pretrained(MODEL_NAME)

    if tokenizer.pad_token_id is None:
        tokenizer.pad_token = tokenizer.eos_token

    generator = pipeline(
        "text-generation",
        model=model,
        tokenizer=tokenizer,
        device=-1
    )

    return generator


# -----------------------------
# Generate Response
# -----------------------------

def generate_response(user_input: str, personality: str):

    persona = _normalize_personality(personality)

    prompt = _build_prompt(persona, user_input)

    generator = _get_generator()

    result = generator(
        prompt,
        max_new_tokens=MAX_NEW_TOKENS,
        do_sample=True,
        temperature=0.85,
        top_p=0.92,
        repetition_penalty=1.15,
        pad_token_id=generator.tokenizer.pad_token_id,
    )

    generated_text = result[0]["generated_text"]

    response = _postprocess(prompt, generated_text)

    # -----------------------------
    # Personality Enforcement
    # -----------------------------

    if persona == "rishi":
        response = f"Dear child, {response}"

    elif persona == "teacher":
        response = f"As a Computer Science teacher, let me explain. {response}"

    elif persona == "woman":
        response = f"I understand. {response}"

    elif persona == "genz":
        response = f"Bro, {response}"

    conversation_history.append(f"Assistant: {response}")

    return response