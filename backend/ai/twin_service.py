import logging
from .config import get_ai_client_and_model

logger = logging.getLogger(__name__)


def personalize_resume(resume_text: str, job_description: str) -> str:
    """Auto-optimize resume for a specific job description."""
    try:
        client, model = get_ai_client_and_model()

        prompt = f"""You are a World-Class AI Resume Personalization Engine. Optimize the user's resume for the target job description to maximize ATS compatibility and interview callback rate.

ORIGINAL RESUME:
{resume_text}

TARGET JOB DESCRIPTION:
{job_description}

Respond with:

### 🎯 ATS KEYWORD ANALYSIS
- **Missing Keywords**: List every important keyword from the JD that's absent from the resume.
- **Keyword Match %**: Before optimization: X%

### ✍️ OPTIMIZED RESUME BULLETS
Rewrite the 5 most impactful bullet points from the resume, incorporating missing keywords:
1. ORIGINAL: [original bullet]
   OPTIMIZED: [rewritten bullet with keywords, using STAR method and metrics]

### 📊 ATS SCORE PREDICTION
- **Before**: X/100
- **After Optimization**: Y/100
- **Net Gain**: +Z points

### 🔑 ADDITIONAL SECTIONS TO ADD
- Skills to add to the Skills section.
- Certifications to highlight.

### ⚡ COMPLEXITY MATCH
- Does the resume demonstrate complexity matching the role's technical requirements? [Yes/Partial/No]
- Recommended algorithmic/systems knowledge to highlight."""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert ATS optimization specialist and resume writer."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Resume personalization error: {e}")
        raise e


def run_career_simulation(resume_skills: str, scenario: str, target_roles: str) -> str:
    """Simulate what-if career decisions and their impact."""
    try:
        client, model = get_ai_client_and_model()

        prompt = f"""You are a Career Digital Twin Simulator. Calculate the probabilistic impact of the user's planned actions on their job market position.

CURRENT SKILL PROFILE:
{resume_skills}

SIMULATION SCENARIO (What-If):
{scenario}

TARGET ROLES:
{target_roles}

Generate a simulation report:

### 🔮 CAREER SIMULATION RESULTS

**CURRENT STATE**
- Job Match Score for target roles: X%
- Market Competitiveness Percentile: X%

**POST-SCENARIO STATE** (If user completes: {scenario})
- Projected Job Match Score: Y%
- Market Competitiveness Percentile: Y%
- Expected Match Improvement: +Z%

### 📈 SKILL IMPACT ANALYSIS
For each skill/action in the scenario:
- [Skill]: Adds +X% to match score because [reason]

### 🧮 COMPLEXITY UPGRADE
- Does this scenario improve your algorithmic/system design competency?
- Estimated Big-O improvement: [before → after]

### ⏱️ TIME-TO-IMPACT ESTIMATE
- How long to implement the scenario: X weeks/months
- ROI: X% match increase per week invested

### 🎯 RECOMMENDED NEXT SCENARIO
- After this, simulate: [next best scenario]"""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a quantitative career strategist and simulation engine."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Career simulation error: {e}")
        raise e


def generate_networking_intelligence(connections: list, target_companies: list) -> str:
    """Generate networking strategy and referral recommendations."""
    try:
        client, model = get_ai_client_and_model()

        connections_str = "\n".join([f"- {c.get('name','?')} at {c.get('company','?')} ({c.get('role','')})" for c in connections]) or "No connections logged."
        companies_str = ", ".join(target_companies) if target_companies else "General tech companies"

        prompt = f"""You are an AI Networking Intelligence Engine. Analyze the user's professional network and generate a laser-focused networking strategy.

CURRENT CONNECTIONS:
{connections_str}

TARGET COMPANIES:
{companies_str}

Generate:

### 🕸️ NETWORK ANALYSIS

**REFERRAL OPPORTUNITIES**
- Which connections could provide referrals at target companies?

**HIGH-VALUE CONNECTIONS**
- Top 3 most strategically valuable connections and how to leverage them.

**NETWORK GAPS**
- Which companies/roles have zero network coverage?

### 📧 OUTREACH STRATEGY
- 3 specific people to reach out to this week with opening message templates.

### 🎯 NETWORK EXPANSION PLAN
- 5 specific types of people to connect with on LinkedIn this week.
- Communities/events to join.

### 🔁 RELATIONSHIP MAINTENANCE
- Which existing connections to re-engage and how."""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are an expert in professional networking and career relationship management."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Networking intelligence error: {e}")
        raise e
