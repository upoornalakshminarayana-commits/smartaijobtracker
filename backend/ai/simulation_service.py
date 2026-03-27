import logging
from .config import get_ai_client_and_model

logger = logging.getLogger(__name__)


def start_interview_session(role: str, skills: list) -> dict:
    """Generate the first interview question to start a session."""
    try:
        client, model = get_ai_client_and_model()
        skills_str = ", ".join(skills) if skills else "general software engineering"

        prompt = f"""You are a Principal Software Engineer and Technical Director at a Fortune 50 deep-tech firm interviewing an elite candidate for: **{role}**
Key skills to evaluate: {skills_str}

Ask the FIRST interview question. It must be high-stakes, open-ended, and technically demanding. 
Expect a high level of abstraction and architectural depth.
Format strictly as:
QUESTION: [your question here]
TYPE: [Technical/Behavioral/System Design]"""

        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": "You are a strict but fair technical interviewer."},
                      {"role": "user", "content": prompt}],
            temperature=0.2,
        )
        content = response.choices[0].message.content
        return {"question": content, "question_number": 1}
    except Exception as e:
        logger.error(f"Interview session start error: {e}")
        raise e


def evaluate_answer_and_next_question(role: str, question: str, answer: str, question_number: int) -> dict:
    """Evaluate candidate's answer and generate the next question."""
    try:
        client, model = get_ai_client_and_model()

        prompt = f"""You are a Senior Technical Director interviewing a candidate for: **{role}**

Previous Question: {question}
Candidate's Answer: {answer}

1. First, perform a deep-tissue evaluation of the candidate's answer. Be critical of technical inaccuracy, hand-waving, or poor architectural choices:
SCORE_TECHNICAL: [0-10]
SCORE_ARCHITECTURE: [0-10]
SCORE_COMPLEXITY_AWARENESS: [0-10] — Assess their understanding of Big-O time/space trade-offs.
FEEDBACK: [A rigorous, 3-sentence evaluation of the answer. Identify exactly where they succeeded or failed in engineering rigor.]

2. Then ask the NEXT interview question (question #{question_number + 1}):
QUESTION: [next question, building on their answer or changing topic]
TYPE: [Technical/Behavioral/System Design]

If this is question #5 or later, end with:
SESSION_COMPLETE: true"""

        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": "You are a strict technical interviewer. Be precise and evaluative."},
                      {"role": "user", "content": prompt}],
            temperature=0.2,
        )
        return {"response": response.choices[0].message.content, "question_number": question_number + 1}
    except Exception as e:
        logger.error(f"Interview evaluation error: {e}")
        raise e


def generate_interview_report(role: str, transcript: list) -> str:
    """Generate a final evaluation report from the full interview transcript."""
    try:
        client, model = get_ai_client_and_model()
        transcript_str = "\n".join([f"Q{i+1}: {t['question']}\nA: {t['answer']}" for i, t in enumerate(transcript)])

        prompt = f"""You are a Hiring Manager evaluating a full interview transcript for: **{role}**

TRANSCRIPT:
{transcript_str}

Generate a structured final evaluation:

### 🏆 OVERALL VERDICT
- Hire / Hold / Reject — with confidence percentage.

### 📊 SCORECARD
- Technical Knowledge: X/10
- Communication: X/10
- Problem Solving: X/10
- Algorithmic Complexity Awareness (Big-O): X/10
- Overall Score: X/40

### ✅ STRENGTHS
- Top 3 strengths observed.

### ❌ WEAKNESSES
- Top 3 critical gaps.

### 💬 FINAL RECOMMENDATION
- One paragraph on why to hire or not."""

        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": "You are an expert hiring manager."},
                      {"role": "user", "content": prompt}],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Interview report error: {e}")
        raise e
