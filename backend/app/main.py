# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config.db import connect_db, close_db
from app.routes import auth, domains, skills, tasks, ai, tests, resume
from app.routes import certificates, achievements, social, analytics, notifications, projects
from app.routes import jobs


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="Upnexis Universal Career Platform API",
    description="AI-powered platform for ANY domain — IT, Engineering, Medical, Law, Business, Creative, Government",
    version="2.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(domains.router)
app.include_router(skills.router)
app.include_router(tasks.router)
app.include_router(projects.router)
app.include_router(certificates.router)
app.include_router(achievements.router)
app.include_router(social.router)
app.include_router(resume.router)
app.include_router(ai.router)
app.include_router(tests.router)
app.include_router(jobs.router)
app.include_router(analytics.router)
app.include_router(notifications.router)


@app.get("/")
async def root():
    return {
        "app": "Upnexis Universal Career Platform",
        "version": "2.1.0",
        "status": "running",
        "docs": "/docs",
        "supported_domains": ["IT & Software", "Core Engineering", "Medical", "Law", "Business & Finance", "Creative Arts", "Government Exams"],
        "features": ["Real-time Job Search (Adzuna)", "AI Match Scoring", "AI Task Generation", "AI Skill Generation", "AI Project Generation", "AI Mentor Chat", "Career Roadmap", "ATS Resume Scoring"]
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "version": "2.1.0"}
