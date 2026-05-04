from fastapi import APIRouter, HTTPException, Depends, Query
from datetime import datetime
from bson import ObjectId
from typing import Optional

from app.config.db import get_db
from app.schemas.task_schemas import TaskCreate, TaskUpdate, TaskStatusUpdate
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get("")
async def get_tasks(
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
    docs = await db.tasks.find(query).sort("created_at", -1).to_list(500)
    return serialize(docs)


@router.post("", status_code=201)
async def create_task(body: TaskCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "title": body.title,
        "description": body.description,
        "difficulty": body.difficulty,
        "domain": body.domain,
        "skills": body.skills,
        "technologies": body.technologies,
        "outcome": body.outcome,
        "estimated_time": body.estimated_time,
        "goal_type": body.goal_type,
        "notes": body.notes,
        "status": "not-started",
        "test_questions": [],
        "test_result": None,
        "created_at": datetime.utcnow(),
        "completed_at": None,
    }
    result = await db.tasks.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.post("/bulk", status_code=201)
async def create_tasks_bulk(tasks: list[TaskCreate], current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = []
    for body in tasks:
        doc = {
            "user_id": current_user["id"],
            "title": body.title,
            "description": body.description,
            "difficulty": body.difficulty,
            "domain": body.domain,
            "skills": body.skills,
            "technologies": body.technologies,
            "outcome": body.outcome,
            "estimated_time": body.estimated_time,
            "goal_type": body.goal_type,
            "notes": body.notes,
            "status": "not-started",
            "test_questions": [],
            "test_result": None,
            "created_at": datetime.utcnow(),
            "completed_at": None,
        }
        docs.append(doc)

    if docs:
        result = await db.tasks.insert_many(docs)
        for i, oid in enumerate(result.inserted_ids):
            docs[i]["_id"] = oid

    return serialize(docs)


@router.put("/{task_id}")
async def update_task(task_id: str, body: TaskUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    if update_data.get("status") == "completed":
        update_data["completed_at"] = datetime.utcnow()

    result = await db.tasks.update_one(
        {"_id": ObjectId(task_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")

    updated = await db.tasks.find_one({"_id": ObjectId(task_id)})
    return serialize(updated)


@router.patch("/{task_id}/status")
async def update_task_status(task_id: str, body: TaskStatusUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {"status": body.status}
    if body.status == "completed":
        update_data["completed_at"] = datetime.utcnow()

    result = await db.tasks.update_one(
        {"_id": ObjectId(task_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")

    updated = await db.tasks.find_one({"_id": ObjectId(task_id)})
    return serialize(updated)


@router.delete("/{task_id}", status_code=204)
async def delete_task(task_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.tasks.delete_one({"_id": ObjectId(task_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
