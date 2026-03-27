from .base_agent import BaseAgent

class ResumeAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Resume Specialist",
            system_prompt="""You are an elite Tech Resume Architect. 
            Format: High-impact bullet points, Big-O complexity analysis, and ATS optimization.
            Focus on quantifying impact and highlighting technical depth.
            Keep it concise but technical."""
        )
