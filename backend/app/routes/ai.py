# backend/app/routes/ai.py — All AI endpoints, universal domain support
from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from pydantic import BaseModel
from typing import List

from app.config.db import get_db
from app.schemas.misc_schemas import AITaskRequest, AITestRequest, AIExplainRequest
from app.utils.auth import get_current_user
from app.ai.ai_service import (
    generate_tasks, generate_test_questions, explain_concept,
    mentor_chat, generate_career_roadmap, score_resume_ats,
    generate_projects, generate_skills_for_domain, compute_job_match_score,
)

router = APIRouter(prefix="/ai", tags=["AI"])


class MentorChatRequest(BaseModel):
    message: str
    history: List[dict] = []
    user_domain: str = ""
    user_skills: List[str] = []


class CareerRoadmapRequest(BaseModel):
    domain: str
    current_skills: List[str] = []
    goal: str = "get a job"


class ATSScoreRequest(BaseModel):
    resume_text: str
    job_description: str


class ProjectGenerateRequest(BaseModel):
    domain: str
    level: str = "intermediate"
    goal: str = "portfolio"


class SkillGenerateRequest(BaseModel):
    domain: str


class JobMatchScoreRequest(BaseModel):
    user_skills: List[str]
    job_description: str


@router.post("/generate-tasks")
async def ai_generate_tasks(body: AITaskRequest, current_user: dict = Depends(get_current_user)):
    try:
        tasks = await generate_tasks(body.domain, body.skill_level, body.goal_type, body.skills, body.technologies)
        if not tasks:
            raise HTTPException(status_code=500, detail="AI returned no tasks.")
        return {"tasks": tasks, "count": len(tasks)}
    except HTTPException: raise
    except Exception as e: raise HTTPException(status_code=500, detail=f"Task generation failed: {str(e)}")


@router.post("/generate-test")
async def ai_generate_test(body: AITestRequest, current_user: dict = Depends(get_current_user)):
    db = get_db()
    try:
        questions = await generate_test_questions(body.domain, body.task_title, body.difficulty, body.skills)
        if not questions:
            raise HTTPException(status_code=500, detail="AI returned no questions.")
        if body.task_id:
            await db.tasks.update_one(
                {"_id": ObjectId(body.task_id), "user_id": current_user["id"]},
                {"$set": {"test_questions": questions, "status": "in-progress"}}
            )
        return {"questions": questions, "count": len(questions)}
    except HTTPException: raise
    except Exception as e: raise HTTPException(status_code=500, detail=f"Test generation failed: {str(e)}")


@router.post("/explain")
async def ai_explain(body: AIExplainRequest, current_user: dict = Depends(get_current_user)):
    try:
        explanation = await explain_concept(body.concept, body.domain, body.level)
        return {"explanation": explanation, "concept": body.concept, "domain": body.domain}
    except Exception as e: raise HTTPException(status_code=500, detail=f"Explanation failed: {str(e)}")


@router.post("/mentor")
async def ai_mentor(body: MentorChatRequest, current_user: dict = Depends(get_current_user)):
    try:
        response = await mentor_chat(body.message, body.history, body.user_domain, body.user_skills)
        return {"response": response, "role": "assistant"}
    except Exception as e: raise HTTPException(status_code=500, detail=f"Mentor failed: {str(e)}")


@router.post("/career-roadmap")
async def ai_career_roadmap(body: CareerRoadmapRequest, current_user: dict = Depends(get_current_user)):
    try:
        roadmap = await generate_career_roadmap(body.domain, body.current_skills, body.goal)
        if not roadmap: raise HTTPException(status_code=500, detail="Failed to generate roadmap.")
        return roadmap
    except HTTPException: raise
    except Exception as e: raise HTTPException(status_code=500, detail=f"Roadmap failed: {str(e)}")


@router.post("/ats-score")
async def ai_ats_score(body: ATSScoreRequest, current_user: dict = Depends(get_current_user)):
    try:
        return await score_resume_ats(body.resume_text, body.job_description)
    except Exception as e: raise HTTPException(status_code=500, detail=f"ATS scoring failed: {str(e)}")


@router.post("/generate-projects")
async def ai_generate_projects(body: ProjectGenerateRequest, current_user: dict = Depends(get_current_user)):
    try:
        projects = await generate_projects(body.domain, body.level, body.goal)
        if not projects: raise HTTPException(status_code=500, detail="AI returned no projects.")
        return {"projects": projects, "count": len(projects)}
    except HTTPException: raise
    except Exception as e: raise HTTPException(status_code=500, detail=f"Project generation failed: {str(e)}")


@router.post("/generate-skills")
async def ai_generate_skills(body: SkillGenerateRequest, current_user: dict = Depends(get_current_user)):
    """Generate 12 industry-relevant skills for any domain."""
    try:
        skills = await generate_skills_for_domain(body.domain)
        if not skills: raise HTTPException(status_code=500, detail="AI returned no skills.")
        return {"skills": skills, "domain": body.domain, "count": len(skills)}
    except HTTPException: raise
    except Exception as e: raise HTTPException(status_code=500, detail=f"Skill generation failed: {str(e)}")


@router.post("/match-score")
async def ai_match_score(body: JobMatchScoreRequest, current_user: dict = Depends(get_current_user)):
    """AI match score between user skills and a job description."""
    try:
        return await compute_job_match_score(body.user_skills, body.job_description)
    except Exception as e: raise HTTPException(status_code=500, detail=f"Match score failed: {str(e)}")
