import logging
from .config import get_ai_client_and_model

logger = logging.getLogger(__name__)


def generate_career_roadmap(target_role: str, current_skills: str = "") -> str:
    """Generate a step-by-step career GPS roadmap for a target role."""
    try:
        client, model = get_ai_client_and_model()

        prompt = f"""You are an Advanced Career GPS Strategist and Executive Consultant.
Generate an academically-rigorous, high-fidelity step-by-step career roadmap for the target role. 
Analyze the path as if you are designing a curriculum for a world-class engineering institute.

TARGET ROLE: {target_role}
CURRENT SKILLS: {current_skills or 'Not specified — assume beginner level.'}

Generate the roadmap in this EXACT format:

### 🗺️ CAREER GPS: {target_role.upper()}

**PHASE 1 — FOUNDATION (Months 1-2)**
- Step 1: [Skill/action] — Why: [1 sentence]
- Step 2: [Skill/action] — Why: [1 sentence]

**PHASE 2 — CORE SKILLS (Months 3-5)**
- Step 3: [Skill/action] — Why: [1 sentence]
- Step 4: [Skill/action] — Why: [1 sentence]

**PHASE 3 — SPECIALIZATION (Months 6-8)**
- Step 5: [Skill/action] — Why: [1 sentence]
- Step 6: [Skill/action] — Why: [1 sentence]

**PHASE 4 — JOB READY (Months 9-12)**
- Step 7: [Skill/action] — Why: [1 sentence]
- Step 8: [Skill/action] — Why: [1 sentence]

### 🔑 KEY CHECKPOINTS
- Month 3: [Milestone]
- Month 6: [Milestone]
- Month 12: [Job Ready Milestone]

### ⚡ FASTEST PATH (For experienced candidates)
- If you already know [X], skip to Phase [Y].

### 📈 MARKET COMPLEXITY RATING
- Role Difficulty: [Easy/Medium/Hard/Expert]
- Estimated time to first job: [X months]
- Big-O Career Complexity: O([n]) — [brief justification]"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert career navigator and learning strategist."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Career roadmap error: {e}")
        raise e


def generate_market_intelligence() -> str:
    """Generate AI analysis of current job market trends."""
    try:
        client, model = get_ai_client_and_model()

        prompt = """You are a Senior Quantitative Job Market Analyst. 
Based on deep-layer synthesized market signals and global tech industry trends, provide a comprehensive snapshot of high-stakes hiring movements.

Generate a Deep-Layer Strategic Market Intelligence Report:

### 🚀 FASTEST GROWING ROLES (2024-2025)
- List top 5 roles with estimated growth % 

### 📈 TRENDING TECHNOLOGIES
- Top 10 trending skills/technologies employers are demanding right now.

### 📉 DECLINING SKILLS
- 5 technologies/skills that are losing demand.

### ⚡ HIRING SPIKE ALERTS
- 3 sectors currently experiencing massive hiring surges.

### 🤖 AI & LLM IMPACT
- How AI is reshaping job requirements across all sectors.

### 🎯 SALARY TRENDS
- Top-paying skills in software engineering right now.

### ⚠️ EARLY WARNING
- 2 upcoming disruptions in hiring that job seekers should prepare for.

Be specific, data-driven, and direct."""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a top-tier job market analyst and industry researcher."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Market intelligence error: {e}")
        raise e


def find_hidden_opportunities(user_skills: str, target_sector: str = "") -> str:
    """Identify hidden/emerging job opportunities."""
    try:
        client, model = get_ai_client_and_model()

        prompt = f"""You are an AI Opportunity Scout. Based on the user's skill set, identify HIDDEN job opportunities — companies and sectors likely to start hiring soon.

USER SKILLS: {user_skills}
TARGET SECTOR: {target_sector or 'Open to all sectors'}

Generate:

### 🔍 HIDDEN OPPORTUNITY RADAR

**HIGH PROBABILITY OPPORTUNITIES**
- 3 company types or sectors likely to hire someone with these skills very soon.

**EMERGING ROLE MATCHES**
- 3 new/emerging job titles this person is uniquely positioned for.

**STEALTH HIRING SIGNALS**
- Industry signals suggesting upcoming talent demand (funding, product launches, etc.)

**FIRST-MOVER ADVANTAGE**
- 2 skills to learn NOW that will be in extremely high demand in 6-12 months.

**RECOMMENDED ACTIONS**
- 3 concrete steps to position for these opportunities today."""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert in career intelligence and emerging market opportunities."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Hidden opportunities error: {e}")
        raise e
