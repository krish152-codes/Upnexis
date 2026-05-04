from fastapi import APIRouter, Depends
from app.config.db import get_db
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("")
async def get_analytics(current_user: dict = Depends(get_current_user)):
    db = get_db()
    uid = current_user["id"]

    all_tasks = await db.tasks.find({"user_id": uid}).to_list(1000)
    total_tasks = len(all_tasks)
    completed_tasks = [t for t in all_tasks if t.get("status") == "completed"]
    in_progress_tasks = [t for t in all_tasks if t.get("status") == "in-progress"]
    completion_pct = round((len(completed_tasks) / total_tasks * 100), 1) if total_tasks > 0 else 0

    domains = await db.domains.find({"user_id": uid}).to_list(100)
    skills = await db.skills.find({"user_id": uid}).to_list(500)
    certificates = await db.certificates.find({"user_id": uid}).to_list(100)
    achievements = await db.achievements.find({"user_id": uid}).to_list(100)

    # Domain progress: count completed tasks per domain
    domain_progress = {}
    for d in domains:
        dname = d["name"]
        d_tasks = [t for t in all_tasks if t.get("domain") == dname]
        d_completed = [t for t in d_tasks if t.get("status") == "completed"]
        domain_progress[dname] = {
            "total": len(d_tasks),
            "completed": len(d_completed),
            "percentage": round(len(d_completed) / len(d_tasks) * 100, 1) if d_tasks else 0,
        }

    # Skill distribution
    skill_by_proficiency = {}
    for s in skills:
        prof = s.get("proficiency", "beginner")
        skill_by_proficiency[prof] = skill_by_proficiency.get(prof, 0) + 1

    # Difficulty breakdown
    difficulty_stats = {}
    for t in all_tasks:
        diff = t.get("difficulty", "medium")
        if diff not in difficulty_stats:
            difficulty_stats[diff] = {"total": 0, "completed": 0}
        difficulty_stats[diff]["total"] += 1
        if t.get("status") == "completed":
            difficulty_stats[diff]["completed"] += 1

    return {
        "overview": {
            "total_tasks": total_tasks,
            "completed_tasks": len(completed_tasks),
            "in_progress_tasks": len(in_progress_tasks),
            "task_completion_percentage": completion_pct,
            "total_skills": len(skills),
            "total_domains": len(domains),
            "total_certificates": len(certificates),
            "total_achievements": len(achievements),
        },
        "domain_progress": domain_progress,
        "skill_by_proficiency": skill_by_proficiency,
        "difficulty_stats": difficulty_stats,
    }
