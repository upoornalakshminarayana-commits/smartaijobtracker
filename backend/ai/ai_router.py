import asyncio
import logging
import time
from typing import AsyncGenerator, Dict, Any, List, Optional
from .agents.resume_agent import ResumeAgent
from .agents.market_agent import MarketAgent
from .agents.strategy_agent import StrategyAgent

logger = logging.getLogger(__name__)

class AIRouter:
    def __init__(self):
        self.resume_agent = ResumeAgent()
        self.market_agent = MarketAgent()
        self.strategy_agent = StrategyAgent()

    def _get_agent_for_task(self, task_type: str):
        """Task-to-Agent Mapping (Multi-Agent Dispatch)."""
        resume_tasks = [
            "resume_analysis", "resume_analyzer", "resume_improver", 
            "job_match", "resume_personalizer"
        ]
        market_tasks = ["market_trends", "hidden_opportunities", "career_insights"]
        
        if task_type in resume_tasks:
            return self.resume_agent
        if task_type in market_tasks:
            return self.market_agent
        
        # Default for strategy / copilot tasks
        return self.strategy_agent

    async def generate_ai_response(self, task_type: str, context: Optional[Dict[str, Any]] = None, use_streaming: bool = False) -> Any:
        """Main orchestrator for AI Multi-Agent execution."""
        start_time = time.time()
        agent = self._get_agent_for_task(task_type)
        
        logger.info(f"AIRouting: Dispatched task {task_type} to Agent {agent.name}")
        
        try:
            return await agent.execute(task_type, context or {}, use_streaming)
        finally:
            end_time = time.time()
            logger.info(f"AIRouting: {task_type} turn-around: {end_time - start_time:.2f}s")
