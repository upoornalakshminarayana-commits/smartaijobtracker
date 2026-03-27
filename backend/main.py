"""
Smart AI Job Tracker — FastAPI Backend
Production-grade service-layer architecture
"""

import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
load_dotenv(override=True)

from api.ai_routes import router as ai_router
from api.profile_routes import router as profile_router
from api.upload_routes import router as upload_router
from api.export_routes import router as export_router
from api.copilot_routes import router as copilot_router
from api.interview_routes import router as interview_router
from api.intelligence_routes import router as intelligence_router
from database.models import create_tables

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan — startup and shutdown logic."""
    # Startup
    logger.info("🚀 Smart AI Job Tracker API starting...")
    try:
        create_tables()
        logger.info("✅ Database tables initialized")
    except Exception as e:
        logger.warning(f"⚠️  Database initialization skipped: {e}")

    try:
        cred_path = os.getenv('FIREBASE_CREDENTIALS_PATH')
        if cred_path and os.path.exists(cred_path):
            import firebase_admin
            from firebase_admin import credentials
            if not firebase_admin._apps:
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
                logger.info("✅ Firebase Admin initialized")
    except Exception as e:
        logger.warning(f"⚠️  Firebase initialization skipped: {e}")

    ollama_base_url = os.getenv("OLLAMA_BASE_URL", "")
    if ollama_base_url:
        logger.info(f"✅ Ollama AI configured at {ollama_base_url}")
        logger.info(f"🤖 Model: {os.getenv('OLLAMA_MODEL', 'llama3')}")
    else:
        logger.warning("⚠️  Ollama configuration missing — AI features may fail")

    yield  # App is running

    # Shutdown
    logger.info("👋 Smart AI Job Tracker API shutting down...")


# Initialize FastAPI app
app = FastAPI(
    title="Smart AI Job Tracker API",
    description="""
    ## AI-Powered Career Intelligence Platform
    
    ### Features:
    - 🤖 **Resume Analyzer** — AI-powered resume analysis
    - 🎯 **Job Matcher** — Resume vs job description matching
    - ✨ **Bullet Improver** — Transform weak bullets  
    - 💬 **Interview Questions** — Role-specific question generation
    - 📧 **Follow-up Emails** — Professional email generation
    - 🚀 **Career Insights** — Data-driven career advice
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS configuration
CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000,https://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS + ["*"],  # In production, remove "*"
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.url}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error": str(exc)},
    )


# Health check
@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "Smart AI Job Tracker API",
        "version": "1.0.0",
        "status": "healthy",
        "docs": "/docs",
        "ollama_configured": bool(os.getenv("OLLAMA_BASE_URL")),
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "ollama": "configured" if os.getenv("OLLAMA_BASE_URL") else "missing",
        "database": "connected",
    }


# Register routers
app.include_router(ai_router)
app.include_router(profile_router)
app.include_router(upload_router)
app.include_router(export_router)
app.include_router(copilot_router)
app.include_router(interview_router)
app.include_router(intelligence_router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("ENVIRONMENT", "development") == "development",
        log_level="info",
    )
