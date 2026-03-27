import logging
import asyncio
import time
from typing import Dict, Any, Optional, AsyncGenerator
from ..ollama_service import OllamaService
from ..gemini_service import GeminiService
from ..prompt_builder import PromptBuilder
from ..response_formatter import ResponseFormatter

logger = logging.getLogger(__name__)

# Simple in-memory cache for repeated prompts (Task 9)
AI_CACHE: Dict[str, Dict[str, Any]] = {}

class BaseAgent:
    def __init__(self, name: str, system_prompt: str):
        self.name = name
        self.system_prompt = system_prompt
        self.ollama = OllamaService()
        self.gemini = GeminiService()
        self.formatter = ResponseFormatter()
        self.prompt_builder = PromptBuilder()

    async def execute(self, task_type: str, context: Dict[str, Any], use_streaming: bool = False) -> Any:
        """Execute agent task with caching and fallback (Tasks 7 & 8)."""
        prompt = self.prompt_builder.get_prompt(task_type, **context)
        cache_key = f"{self.name}:{task_type}:{prompt}"

        # 1. Check Cache (Task 9)
        if not use_streaming and cache_key in AI_CACHE:
            expire_time = AI_CACHE[cache_key].get("expires_at", 0)
            if time.time() < expire_time:
                logger.info(f"Agent {self.name}: Cache HIT for {task_type}")
                return AI_CACHE[cache_key]["data"]

        # 2. Routing Logic
        try:
            if use_streaming:
                return self._stream_with_fallback(task_type, prompt)
            else:
                result = await self._generate_with_fallback(task_type, prompt)
                
                # Update Cache (Task 9)
                AI_CACHE[cache_key] = {
                    "data": result,
                    "expires_at": time.time() + 3600 # 1 hour cache
                }
                return result
        except Exception as e:
            logger.error(f"Agent {self.name} execution failure: {e}")
            return self.formatter.format_ai_response(False, "none", None, f"Agent Error: {str(e)}")

    async def _generate_with_fallback(self, task_type: str, prompt: str) -> Dict[str, Any]:
        """Try Ollama with 5s timeout -> Fallback Gemini (Task 7 & 8)."""
        try:
            logger.info(f"Agent {self.name}: trying Ollama for {task_type}")
            result_text = await asyncio.wait_for(
                self.ollama.generate_response(prompt, self.system_prompt), 
                timeout=5.0
            )
            return self.formatter.format_ai_response(True, "ollama", result_text)
        except (Exception, asyncio.TimeoutError) as e:
            logger.warning(f"Agent {self.name}: Ollama failed or timed out: {e}. Switching to Gemini.")
            try:
                result_text = await self.gemini.generate_response(prompt)
                return self.formatter.format_ai_response(True, "gemini", result_text)
            except Exception as gem_e:
                logger.error(f"Agent {self.name}: Total failure for {task_type}: {gem_e}")
                return self.formatter.format_ai_response(False, "none", None, f"All AI providers failed: {gem_e}")

    async def _stream_with_fallback(self, task_type: str, prompt: str) -> AsyncGenerator[str, None]:
        """Streaming with fallback logic."""
        try:
            async for chunk in self.ollama.stream_response(prompt, self.system_prompt):
                yield chunk
        except Exception as e:
            logger.warning(f"Agent {self.name}: Ollama streaming failed: {e}. Switching to Gemini.")
            async for chunk in self.gemini.stream_response(prompt):
                yield chunk
