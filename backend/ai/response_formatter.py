import json
import logging
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)

class ResponseFormatter:
    @staticmethod
    def format_ai_response(success: bool, provider: str, data: Any, error: Optional[str] = None) -> Dict[str, Any]:
        """Standardize all AI responses into a common JSON structure."""
        return {
            "status": "success" if success else "error",
            "provider": provider,
            "data": data,
            "error": error
        }

    @staticmethod
    def extract_json(content: str) -> Dict[str, Any]:
        """Extract JSON from AI string if it's wrapped in Markdown ```json ... ``` tags."""
        try:
            # Simple check if content is directly JSON
            return json.loads(content)
        except json.JSONDecodeError:
            # Look for Markdown blocks
            if "```json" in content:
                extracted = content.split("```json")[1].split("```")[0].strip()
                try:
                    return json.loads(extracted)
                except json.JSONDecodeError:
                    pass
            
            # If not JSON, return it as plain string under 'text' key
            return {"content": content}
