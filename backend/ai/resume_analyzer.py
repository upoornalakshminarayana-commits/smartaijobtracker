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
def analyze_resume(resume_text: str) -> str:
    """Analyze a resume and return structured insights."""
    try:
        client, model = get_ai_client_and_model()
        prompt = f"""Fast Tech Audit:
{resume_text}

Format:
### 👔 EXECUTIVE SUMMARY
- 2 sentences.
### 🚀 TOP COMPETITIVE EDGE
- 1 USP.
### 🔍 SKILL MATRIX
- Hard Skills.
- Soft Skills.
- Complexity (Big-O).
- Latent Skills.
### 📉 GAP ANALYSIS
- Technical gaps.
- Big-O gaps.
- Impact gaps.
### 🛠️ ROADMAP
- Immediate fixes.
- Strategic improvements.
### 📊 ATS INTEL & SCORING
- Score: [X]/100
- Parsing Readiness.
- Keyword Density.
### 📈 FINAL GRADE
- Grade (A-F).
- Verdict.
"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert resume reviewer and career coach."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error in analyze_resume: {str(e)}")
        raise e


@retry(
    stop=stop_after_attempt(3), 
    wait=wait_exponential(multiplier=2, min=4, max=20),
    retry=retry_if_exception_type((RateLimitError, APITimeoutError, InternalServerError)),
    reraise=True
)
def match_resume_to_job(resume_text: str, job_description: str) -> str:
    """Compare a resume against a job description."""
    try:
        client, model = get_ai_client_and_model()
        prompt = f"""Fast Job Match ([role] vs [resume]):
{resume_text}
VS
{job_description}

Format:
### 🎯 COMPATIBILITY INDEX
- Score: [X]%
- Verdict: [Fit/Reject]

### ✅ STRENGTHS
- Top 3 matching skills.

### 🚩 GAPS
- Top 3 missing skills.
- Did they miss the required system complexity? [Yes/No]

### 💡 ACTION
- Add 1 specific sentence to the resume to close the biggest gap.


RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}
"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert ATS and HR specialist."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error in match_resume_to_job: {str(e)}")
        raise e


@retry(
    stop=stop_after_attempt(3), 
    wait=wait_exponential(multiplier=2, min=4, max=20),
    retry=retry_if_exception_type((RateLimitError, APITimeoutError, InternalServerError)),
    reraise=True
)
def improve_bullet_point(bullet_point: str) -> str:
    """Transform a weak resume bullet into a powerful one."""
    try:
        client, model = get_ai_client_and_model()
        prompt = f"""Elite Bullet Rewrite (Impact + Complexity):
{bullet_point}

Format:
### ✨ ELITE BULLET POINT
- [Optimized]

### 🔬 WHY IT IS BETTER
- Verb: [Action]
- Metric: [Number]
- Impact: [Business Value]

### 🔄 TECHNICAL/COMPLEXITY VARIANT
- [The same bullet, but reframed to highlight algorithmic efficiency, latency reduction, or big-O scaling]

Original Input: {bullet_point}
"""


        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a professional resume writer."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error in improve_bullet_point: {str(e)}")
        raise e
