from fastapi import APIRouter, HTTPException, Depends, Query
from datetime import datetime
from bson import ObjectId
from typing import Optional, List
from pydantic import BaseModel

from app.config.db import get_db
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/projects", tags=["Projects"])


class MilestoneModel(BaseModel):
    id: str
    title: str
    completed: bool = False


class ProjectCreate(BaseModel):
    title: str
    description: str
    level: str = "intermediate"
    domain: str
    career_goal: str = ""
    tech_stack: List[str] = []
    outcomes: List[str] = []
    milestones: List[MilestoneModel] = []
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    notes: Optional[str] = None


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    level: Optional[str] = None
    status: Optional[str] = None
    tech_stack: Optional[List[str]] = None
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    notes: Optional[str] = None
    milestones: Optional[List[MilestoneModel]] = None


@router.get("")
async def get_projects(
    domain: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    query = {"user_id": current_user["id"]}
    if domain:
        query["domain"] = domain
    if status:
        query["status"] = status
    docs = await db.projects.find(query).sort("created_at", -1).to_list(500)
    return serialize(docs)


@router.post("", status_code=201)
async def create_project(body: ProjectCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "title": body.title,
        "description": body.description,
        "level": body.level,
        "domain": body.domain,
        "career_goal": body.career_goal,
        "status": "not-started",
        "tech_stack": body.tech_stack,
        "outcomes": body.outcomes,
        "milestones": [m.model_dump() for m in body.milestones],
        "github_url": body.github_url,
        "live_url": body.live_url,
        "notes": body.notes,
        "created_at": datetime.utcnow(),
        "completed_at": None,
    }
    result = await db.projects.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.post("/bulk", status_code=201)
async def create_projects_bulk(projects: List[ProjectCreate], current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = []
    for body in projects:
        doc = {
            "user_id": current_user["id"],
            "title": body.title,
            "description": body.description,
            "level": body.level,
            "domain": body.domain,
            "career_goal": body.career_goal,
            "status": "not-started",
            "tech_stack": body.tech_stack,
            "outcomes": body.outcomes,
            "milestones": [m.model_dump() for m in body.milestones],
            "github_url": body.github_url,
            "live_url": body.live_url,
            "notes": body.notes,
            "created_at": datetime.utcnow(),
            "completed_at": None,
        }
        docs.append(doc)
    if docs:
        result = await db.projects.insert_many(docs)
        for i, oid in enumerate(result.inserted_ids):
            docs[i]["_id"] = oid
    return serialize(docs)


@router.put("/{project_id}")
async def update_project(project_id: str, body: ProjectUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    if update_data.get("status") == "completed":
        update_data["completed_at"] = datetime.utcnow()

    if "milestones" in update_data:
        update_data["milestones"] = [m if isinstance(m, dict) else m.model_dump() for m in update_data["milestones"]]

    result = await db.projects.update_one(
        {"_id": ObjectId(project_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")

    updated = await db.projects.find_one({"_id": ObjectId(project_id)})
    return serialize(updated)


@router.delete("/{project_id}", status_code=204)
async def delete_project(project_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.projects.delete_one({"_id": ObjectId(project_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
