import os
import logging
from .config import get_ai_client_and_model
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from openai import RateLimitError, APITimeoutError, InternalServerError

logger = logging.getLogger(__name__)

@retry(
    stop=stop_after_attempt(3), 
    wait=wait_exponential(multiplier=2, min=4, max=20),
    retry=retry_if_exception_type((RateLimitError, APITimeoutError, InternalServerError)),
    reraise=True
)
def generate_interview_questions(role: str, skills: list[str]) -> str:
    """Generate comprehensive interview questions for a job role."""
    try:
        client, model = get_ai_client_and_model()
        skills_str = ", ".join(skills) if skills else "general skills"
        
        prompt = f"""Questions for: {role} ({skills_str})
Provide:
- 3 Tech Questions (Big-O focus)
- 4 Behavioral
- 3 Strategy
- 2 Scenarios
- Scorecard
"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a senior tech interviewer and HR specialist."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error in generate_interview_questions: {str(e)}")
        raise e
