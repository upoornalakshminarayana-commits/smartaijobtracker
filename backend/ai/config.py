import os
from openai import OpenAI
import logging

logger = logging.getLogger(__name__)

def get_ai_client_and_model():
    gemini_key = os.getenv("GEMINI_API_KEY")
    
    if gemini_key:
        logger.info(f"✅ Using Google Gemini via OpenAI-compatible endpoint")
        # Gemini provides an OpenAI-compatible endpoint!
        # This allows us to keep the rest of the code as is.
        client = OpenAI(
            api_key=gemini_key,
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
            timeout=600.0
        )
        # Using the model from .env if specified, else flash-2.0 which is high-speed
        model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
        return client, model

    # Fallback to Ollama if no Gemini key
    ollama_base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434/v1")
    ollama_model = os.getenv("OLLAMA_MODEL", "llama3.2:latest") 
    
    logger.info(f"Using Ollama at {ollama_base_url} with model {ollama_model}")
    
    client = OpenAI(
        api_key="ollama", 
        base_url=ollama_base_url,
        timeout=1200.0
    )
    return client, ollama_model
