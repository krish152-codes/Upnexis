from fastapi import APIRouter, HTTPException, Depends, Query
from datetime import datetime
from bson import ObjectId
from typing import Optional

from app.config.db import get_db
from app.schemas.skill_schemas import SkillCreate, SkillUpdate
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/skills", tags=["Skills"])


@router.get("")
async def get_skills(
    domain: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    query = {"user_id": current_user["id"]}
    if domain:
        query["domain"] = domain
    docs = await db.skills.find(query).to_list(500)
    return serialize(docs)


@router.post("", status_code=201)
async def add_skill(body: SkillCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "name": body.name,
        "domain": body.domain,
        "proficiency": body.proficiency,
        "technologies": body.technologies,
        "created_at": datetime.utcnow(),
    }
    result = await db.skills.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.put("/{skill_id}")
async def update_skill(skill_id: str, body: SkillUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.skills.update_one(
        {"_id": ObjectId(skill_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")

    updated = await db.skills.find_one({"_id": ObjectId(skill_id)})
    return serialize(updated)


@router.delete("/{skill_id}", status_code=204)
async def delete_skill(skill_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.skills.delete_one({"_id": ObjectId(skill_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")
