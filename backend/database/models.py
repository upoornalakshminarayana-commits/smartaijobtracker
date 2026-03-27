from sqlalchemy import create_engine, Column, String, Text, DateTime, Enum as SAEnum, Integer, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.sql import func
import os
import uuid


DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./jobtracker.db")

# Handle Supabase/Render PostgreSQL URL format
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Application(Base):
    __tablename__ = "applications"

    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), nullable=False, index=True)
    company = Column(String(255), nullable=False)
    position = Column(String(255), nullable=False)
    location = Column(String(255), default="")
    salary = Column(String(100), default="")
    job_description = Column(Text, default="")
    application_date = Column(String(50), default="")
    status = Column(
        SAEnum("Applied", "Interview", "Assessment", "Offer", "Rejected", name="app_status"),
        default="Applied"
    )
    notes = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class AIAnalysisRecord(Base):
    __tablename__ = "ai_analyses"

    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), nullable=False, index=True)
    analysis_type = Column(String(100), nullable=False)
    result = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), unique=True, nullable=False, index=True)
    github_url = Column(String(255), default="")
    linkedin_url = Column(String(255), default="")
    github_data = Column(Text, default="")
    linkedin_data = Column(Text, default="")
    skills = Column(Text, default="")
    projects = Column(Text, default="")
    experience = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class CareerCopilotInsight(Base):
    __tablename__ = "copilot_insights"
    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), index=True)
    insight_type = Column(String(50))
    content = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class InterviewSimulation(Base):
    __tablename__ = "interview_simulations"
    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), index=True)
    role = Column(String(100))
    transcript = Column(Text)
    score_technical = Column(Integer)
    score_communication = Column(Integer)
    feedback = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class CareerRoadmap(Base):
    __tablename__ = "career_roadmaps"
    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), index=True)
    target_role = Column(String(100))
    milestones = Column(Text)
    progress = Column(Integer, default=0)

class MarketTrend(Base):
    __tablename__ = "market_trends"
    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    skill_or_role = Column(String(100))
    trend_direction = Column(String(50))
    growth_percentage = Column(Float)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

class NetworkingContact(Base):
    __tablename__ = "networking_contacts"
    id = Column(String(50), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), index=True)
    company = Column(String(100))
    contact_name = Column(String(100))
    relationship_strength = Column(Integer)
    last_interaction = Column(DateTime(timezone=True))


def create_tables():
    Base.metadata.create_all(bind=engine)

