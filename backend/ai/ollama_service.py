import os
import json
import httpx
import logging
from typing import AsyncGenerator

logger = logging.getLogger(__name__)

class OllamaService:
    def __init__(self):
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        self.primary_model = os.getenv("OLLAMA_MODEL", "llama3")
        self.fallback_model = os.getenv("OLLAMA_FALLBACK_MODEL", "mistral")
        self.timeout = float(os.getenv("OLLAMA_TIMEOUT", "60.0"))

    async def generate_response(self, prompt: str, system_prompt: str = "You are a specialized AI agent.") -> str:
        """Non-streaming response from Ollama with fallback."""
        try:
            return await self._call_ollama(self.primary_model, prompt, system_prompt, stream=False)
        except Exception as e:
            logger.warning(f"Ollama primary model failed: {e}. Trying fallback {self.fallback_model}")
            return await self._call_ollama(self.fallback_model, prompt, system_prompt, stream=False)

    async def _call_ollama(self, model: str, prompt: str, system_prompt: str, stream: bool) -> str:
        url = f"{self.base_url}/api/chat"
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "stream": stream
        }
        
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            return data['message']['content']

    async def stream_response(self, prompt: str, system_prompt: str = "You are a specialized AI agent.") -> AsyncGenerator[str, None]:
        """Streaming generator for real-time output (Task 3)."""
        url = f"{self.base_url}/api/chat"
        payload = {
            "model": self.primary_model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "stream": True
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        raise Exception(f"Ollama error: {response.status_code}")
                        
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        try:
                            body = json.loads(line)
                            if "message" in body:
                                yield body["message"]["content"]
                            if body.get("done"):
                                break
                        except json.JSONDecodeError:
                            continue
        except Exception as e:
            logger.error(f"Ollama streaming error: {e}")
            raise e
