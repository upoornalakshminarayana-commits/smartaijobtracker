from .base_agent import BaseAgent

class MarketAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Market Intel Watcher",
            system_prompt="""You are an AI-powered Job Market Intelligence Specialist. 
            Focus on real-time salary data, rising technologies, and market sentiment.
            Provide brief, data-backed insights on the tech sector (Software Engineering, AI, Cloud)."""
        )
