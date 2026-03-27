import logging

logger = logging.getLogger(__name__)

class PromptBuilder:
    @staticmethod
    def build_resume_analysis_prompt(resume_text: str) -> str:
        return f"""
        Fast Tech Audit:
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
        
        IMPORTANT: Return the output in structured Markdown.
        """

    @staticmethod
    def build_job_match_prompt(resume_text: str, job_description: str) -> str:
        return f"""
        Fast Job Match ([role] vs [resume]):
        
        RESUME:
        {resume_text}

        VS

        JOB DESCRIPTION:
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
        
        IMPORTANT: Return the output in structured Markdown.
        """

    @staticmethod
    def build_interview_generation_prompt(role: str, skills: list) -> str:
        skills_str = ", ".join(skills)
        return f"""
        Generate comprehensive interview questions for:
        ROLE: {role}
        SKILLS: {skills_str}

        Format:
        ### 💻 TECHNICAL QUESTIONS
        - [Question 1]
        - [Question 2]
        
        ### 🧠 BEHAVIORAL QUESTIONS
        - [Question 1]
        - [Question 2]
        
        ### 🛠️ LIVE CODING / SYSTEM DESIGN
        - [Scenario]

        ### 💡 TIPS FOR THE CANDIDATE
        - [Tip]

        Keep the total response under 150 words.
        """

    @staticmethod
    def build_email_generation_prompt(company_name: str, position: str, interview_date: str, notes: str) -> str:
        return f"""
        Generate a professional follow-up email after an interview.
        COMPANY: {company_name}
        POSITION: {position}
        DATE: {interview_date}
        NOTES: {notes}

        Format:
        ### 📧 FOLLOW-UP EMAIL
        [Subject Line]
        [Email Body]

        ### 📝 WHY IT WORKS
        - [Reason]
        
        Keep it professional and under 100 words.
        """

    @staticmethod
    def build_weekly_strategy_prompt(app_history: list, resume_text: str) -> str:
        history_str = "\n".join([f"- {a.get('company','?')} | {a.get('position','?')} | Status: {a.get('status','?')}" for a in app_history])
        return f"""
        Analyze the following job application history and generate a precise weekly career strategy.
        HISTORY: {history_str}
        RESUME: {resume_text[:500] if resume_text else 'None'}
        
        Format:
        ### 🧠 PATTERN ANALYSIS
        ### ⚠️ CRITICAL SKILL GAPS
        ### 📅 THIS WEEK'S STRATEGY (7 steps)
        ### 🎯 JOB TARGETING ADVICE
        
        Keep the strategy actionable and under 150 words.
        """

    @staticmethod
    def build_rejection_analysis_prompt(rejected_apps: list, resume_text: str) -> str:
        rejected_str = "\n".join([f"- {a.get('company','?')} | {a.get('position','?')} | Notes: {a.get('notes','')}" for a in rejected_apps])
        return f"""
        Detect patterns across rejected applications.
        REJECTED: {rejected_str}
        RESUME: {resume_text[:500] if resume_text else 'None'}
        
        Format:
        ### 🚩 REJECTION PATTERN SUMMARY
        ### 🔍 MISSING KEYWORDS (ATS Gaps)
        ### 📉 RESUME WEAKNESSES
        ### 🛠️ RECOVERY PLAN
        
        Keep the analysis concise (under 150 words).
        """

    @staticmethod
    def build_career_gps_prompt(target_role: str, current_skills: str) -> str:
        return f"""
        Generate a step-by-step career roadmap.
        TARGET ROLE: {target_role}
        CURRENT SKILLS: {current_skills}
        
        Format:
        ### 🗺️ CAREER GPS ROADMAP
        - Phase 1: Skill Acquisition
        - Phase 2: Project Building
        - Phase 3: Networking & Targeting
        - Phase 4: Interview Prep
        """

    @staticmethod
    def build_market_trends_prompt() -> str:
        return """
        Generate a high-level job market intelligence report for the tech industry (Software Engineering, AI, Data Science).
        
        Format:
        ### 📈 MARKET TRENDS REPORT
        ### 🔥 HOTTEST SKILLS
        ### 🏢 ACTIVE SECTORS
        ### 💡 AI INSIGHT
        """

    @staticmethod
    def build_hidden_opportunities_prompt(user_skills: str, target_sector: str) -> str:
        return f"""
        Discover hidden/emerging opportunities for these skills: {user_skills}
        TARGET SECTOR: {target_sector or "General Tech"}
        
        Format:
        ### 🚀 HIDDEN OPPORTUNITIES
        - Emerging startups or sectors.
        - Strategic advice on where to pivot.
        """

    @staticmethod
    def build_resume_personalizer_prompt(resume_text: str, job_description: str) -> str:
        return f"""
        Optimize this resume for this job description.
        RESUME: {resume_text}
        JOB: {job_description}
        
        Format:
        ### ⚡ PERSONALIZED RESUME SUMMARY
        ### 🔧 RECOMMENDED SKILL ADJUSTMENTS
        ### 📝 TARGETED BULLET POINTS
        """

    @staticmethod
    def build_career_simulation_prompt(skills: str, scenario: str, target_roles: str) -> str:
        return f"""
        Simulate a career decision impact.
        CURRENT SKILLS: {skills}
        SCENARIO: {scenario}
        TARGET ROLES: {target_roles}
        
        Format:
        ### 🔮 CAREER SIMULATION RESULT
        - Potential Outcome
        - Probability of Success
        - Recommended Next Move
        """

    @staticmethod
    def build_networking_intelligence_prompt(connections: list, target_companies: list) -> str:
        comps_str = ", ".join(target_companies)
        return f"""
        Generate an AI networking strategy.
        TARGET COMPANIES: {comps_str}
        
        Format:
        ### 🕸️ NETWORKING INTELLIGENCE
        - Connection Strategy
        - Referral Outreach Templates
        - High-Value Targets
        """

    @staticmethod
    def build_resume_improver_prompt(bullet_point: str) -> str:
        return f"""
        Elite Bullet Rewrite (Impact + Complexity):
        {bullet_point}
        
        Format:
        ### ✨ ELITE BULLET POINT
        - [Optimized]
        
        ### 🔬 WHY IT IS BETTER
        - Verb: [Action]
        - Metric: [Number]
        - Impact: [Business Value]
        
        ### 🔄 TECHNICAL/COMPLEXITY VARIANT
        - [Reframed for algorithmic efficiency, latency, or scaling]
        """

    @staticmethod
    def build_career_insights_prompt(app_history: list) -> str:
        history_str = "\n".join([f"- {a.get('company','?')} | {a.get('position','?')} | {a.get('status','?')}" for a in app_history])
        return f"""
        Generate a data-driven career insight report from this trajectory.
        HISTORY: {history_str}
        
        Format:
        ### 📊 APPLICATION TRAJECTORY
        ### 📉 MARKET FIT ANALYSIS
        ### 💡 AI STRATEGIC INSIGHT
        ### 🚀 NEXT LOGICAL STEP
        """

    @classmethod
    def get_prompt(cls, task_type: str, **kwargs) -> str:
        # Map task types to methods
        handlers = {
            "resume_analysis": lambda k: cls.build_resume_analysis_prompt(k.get("resume_text", "")),
            "resume_analyzer": lambda k: cls.build_resume_analysis_prompt(k.get("resume_text", "")),
            "resume_improver": lambda k: cls.build_resume_improver_prompt(k.get("bullet_point", k.get("text", ""))),
            "job_match": lambda k: cls.build_job_match_prompt(k.get("resume_text", ""), k.get("job_description", "")),
            "interview_generation": lambda k: cls.build_interview_generation_prompt(k.get("role", ""), k.get("skills", [])),
            "interview_gen": lambda k: cls.build_interview_generation_prompt(k.get("role", ""), k.get("skills", [])),
            "email_generation": lambda k: cls.build_email_generation_prompt(k.get("company_name", ""), k.get("position", ""), k.get("interview_date", ""), k.get("notes", "")),
            "email_gen": lambda k: cls.build_email_generation_prompt(k.get("company", ""), k.get("role", ""), k.get("date", ""), k.get("notes", "")),
            "weekly_strategy": lambda k: cls.build_weekly_strategy_prompt(k.get("app_history", []), k.get("resume_text", "")),
            "rejection_analysis": lambda k: cls.build_rejection_analysis_prompt(k.get("rejected_apps", []), k.get("resume_text", "")),
            "career_gps": lambda k: cls.build_career_gps_prompt(k.get("target_role", ""), k.get("current_skills", "")),
            "market_trends": lambda k: cls.build_market_trends_prompt(),
            "hidden_opportunities": lambda k: cls.build_hidden_opportunities_prompt(k.get("user_skills", ""), k.get("target_sector", "")),
            "resume_personalizer": lambda k: cls.build_resume_personalizer_prompt(k.get("resume_text", ""), k.get("job_description", "")),
            "career_simulation": lambda k: cls.build_career_simulation_prompt(k.get("skills", ""), k.get("scenario", ""), k.get("target_roles", "")),
            "networking_intelligence": lambda k: cls.build_networking_intelligence_prompt(k.get("connections", []), k.get("target_companies", [])),
            "career_insights": lambda k: cls.build_career_insights_prompt(k.get("app_history", []))
        }
        
        handler = handlers.get(task_type)
        if handler:
            return handler(kwargs)
        
        return f"Task: {task_type}. Context: {kwargs}"
