from fastapi import APIRouter, Depends
from bson import ObjectId
from datetime import datetime

from app.config.db import get_db
from app.schemas.resume_schemas import ResumeUpsert
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/resume", tags=["Resume"])


async def _build_resume(db, user_id: str, user: dict) -> dict:
    """Aggregate all user data into a resume object."""
    skills = await db.skills.find({"user_id": user_id}).to_list(200)
    certificates = await db.certificates.find({"user_id": user_id}).to_list(100)
    achievements = await db.achievements.find({"user_id": user_id}).to_list(100)
    social_links = await db.social_links.find({"user_id": user_id, "include_in_resume": True}).to_list(20)
    saved_resume = await db.resumes.find_one({"user_id": user_id})

    completed_tasks = await db.tasks.find(
        {"user_id": user_id, "status": "completed"}
    ).to_list(50)

    return {
        "user": {
            "name": user.get("name", ""),
            "email": user.get("email", ""),
            "phone": user.get("phone", ""),
            "location": user.get("location", ""),
            "branch": user.get("branch", ""),
            "year": user.get("year", ""),
            "bio": user.get("bio", ""),
            "headline": user.get("headline", ""),
        },
        "summary": saved_resume.get("summary", "") if saved_resume else "",
        "skills": serialize(skills),
        "certificates": serialize(certificates),
        "achievements": serialize(achievements),
        "social_links": serialize(social_links),
        "experience": saved_resume.get("experience", []) if saved_resume else [],
        "education": saved_resume.get("education", []) if saved_resume else [],
        "projects": saved_resume.get("projects", []) if saved_resume else [],
        "completed_tasks": serialize(completed_tasks),
        "template": saved_resume.get("template", "modern") if saved_resume else "modern",
    }


@router.get("")
async def get_resume(current_user: dict = Depends(get_current_user)):
    db = get_db()
    resume = await _build_resume(db, current_user["id"], current_user)
    return resume


@router.post("")
@router.put("")
async def upsert_resume(body: ResumeUpsert, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_doc = {
        "user_id": current_user["id"],
        "summary": body.summary,
        "experience": [e.model_dump() for e in body.experience],
        "education": [e.model_dump() for e in body.education],
        "projects": [p.model_dump() for p in body.projects],
        "template": body.template,
        "updated_at": datetime.utcnow(),
    }
    await db.resumes.update_one(
        {"user_id": current_user["id"]},
        {"$set": update_doc},
        upsert=True
    )
    resume = await _build_resume(db, current_user["id"], current_user)
    return resume
