import logging
from .config import get_ai_client_and_model

logger = logging.getLogger(__name__)

def generate_copilot_strategy(app_history: list, resume_text: str = "") -> str:
    """Generate a weekly career strategy from application history."""
    try:
        client, model = get_ai_client_and_model()

        history_str = "\n".join(
            [f"- {a.get('company','?')} | {a.get('position','?')} | Status: {a.get('status','?')}" for a in app_history]
        ) or "No applications yet."

        prompt = f"""You are an elite AI Career Copilot. Analyze the following job application history and generate a precise, actionable weekly career strategy.

APPLICATION HISTORY:
{history_str}

RESUME SUMMARY:
{resume_text[:500] if resume_text else 'Not provided.'}

Respond in this structure:

### 🧠 PATTERN ANALYSIS
- How many applications, success rate, dominant role types.

### ⚠️ CRITICAL SKILL GAPS
- List top 3 missing technologies/skills based on patterns. Be specific.

### 📅 THIS WEEK'S CAREER STRATEGY (7 actionable steps)
- Each step should be executable in 1-2 hours.

### 🎯 JOB TARGETING ADVICE
- Which companies, roles, or sectors to focus on.

### 💡 AI INSIGHT
- One surprising, data-driven insight (like: "65% of roles you applied to require AWS.")

Be direct, concise, and professional."""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert career strategist and AI analyst."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Copilot strategy error: {e}")
        raise e


def analyze_rejection_patterns(rejected_apps: list, resume_text: str = "") -> str:
    """Detect patterns across rejected applications."""
    try:
        client, model = get_ai_client_and_model()

        rejected_str = "\n".join(
            [f"- {a.get('company','?')} | {a.get('position','?')} | Notes: {a.get('notes','')}" for a in rejected_apps]
        ) or "No rejected applications."

        prompt = f"""You are an AI Rejection Pattern Detector for career optimization.

REJECTED APPLICATIONS:
{rejected_str}

RESUME:
{resume_text[:500] if resume_text else 'Not provided.'}

Respond with:

### 🚩 REJECTION PATTERN SUMMARY
- Common reasons they were likely rejected.

### 🔍 MISSING KEYWORDS (ATS Gaps)
- List top 5 missing keywords/technologies found across job descriptions.

### 📉 RESUME WEAKNESSES
- Specific weaknesses that likely caused rejections.

### 🛠️ RECOVERY PLAN
- 3 specific steps to improve success rate immediately.

### 📊 COMPLEXITY ALIGNMENT SCORE
- Rate the mismatch between resume complexity and target role complexity [O(n) check]: X/10"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a career recovery and pattern analysis specialist."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Rejection analysis error: {e}")
        raise e
