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
def generate_followup_email(
    company_name: str,
    position: str,
    interview_date: str,
    notes: str = ""
) -> str:
    """Generate a professional follow-up email after an interview."""
    try:
        client, model = get_ai_client_and_model()
        prompt = f"""Follow-Up Email ({company_name} - {position}):
Timeline: {interview_date}
Notes: {notes}

Format:
### 📧 MASTER TEMPLATE
### 🧠 STRATEGY
### 🎭 VARIANTS
### 📅 TIMING
"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a career coach and professional writing expert."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error in generate_followup_email: {str(e)}")
        raise e


@retry(
    stop=stop_after_attempt(3), 
    wait=wait_exponential(multiplier=2, min=4, max=20),
    retry=retry_if_exception_type((RateLimitError, APITimeoutError, InternalServerError)),
    reraise=True
)
def generate_career_insights(applications_data: list) -> str:
    """Generate AI career insights from application history."""
    try:
        if not applications_data:
            return "No application data available for analysis."

        client, model = get_ai_client_and_model()
        # Summarize data for the prompt
        total = len(applications_data)
        statuses = {}
        companies = []
        positions = []
        
        for app in applications_data:
            status = app.get("status", "Unknown")
            statuses[status] = statuses.get(status, 0) + 1
            companies.append(app.get("company", ""))
            positions.append(app.get("position", ""))

        summary = f"""
Total applications: {total}
Status breakdown: {statuses}
Companies applied to: {', '.join(set(companies[:20]))}
Positions applied for: {', '.join(set(positions[:20]))}
"""

        prompt = f"""Market Intel Report (Applications: {total}):
Summary: {summary}

Format:
### 📊 MOMENTUM
### 🎯 PATTERNS
### ⚠️ RISKS
### 💡 PIVOT PLAN
### 🚀 MISSION
"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert career coach and data analyst."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error in generate_career_insights: {str(e)}")
        raise e
