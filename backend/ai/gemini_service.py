import os
import logging
from openai import AsyncOpenAI
from typing import AsyncGenerator, Optional

logger = logging.getLogger(__name__)

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
        self.base_url = "https://generativelanguage.googleapis.com/v1beta/openai/"
        self.timeout = float(os.getenv("GEMINI_TIMEOUT", "60.0"))

    async def generate_response(self, prompt: str, system_prompt: str = "You are an expert AI career assistant.") -> str:
        """Non-streaming response from Gemini."""
        if not self.api_key:
            raise Exception("Gemini API Key is missing.")

        client = AsyncOpenAI(
            api_key=self.api_key,
            base_url=self.base_url,
            timeout=self.timeout
        )

        try:
            response = await client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                max_tokens=2048
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Gemini Non-Streaming Error: {str(e)}")
            raise e

    async def stream_response(self, prompt: str, system_prompt: str = "You are an expert AI career assistant.") -> AsyncGenerator[str, None]:
        """Streaming response from Gemini."""
        if not self.api_key:
            raise Exception("Gemini API Key is missing.")

        client = AsyncOpenAI(
            api_key=self.api_key,
            base_url=self.base_url,
            timeout=self.timeout
        )

        try:
            stream = await client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                max_tokens=2048,
                stream=True
            )
            async for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            logger.error(f"Gemini Streaming Error: {str(e)}")
            raise e
