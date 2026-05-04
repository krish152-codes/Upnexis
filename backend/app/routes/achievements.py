from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from app.config.db import get_db
from app.schemas.misc_schemas import AchievementCreate, AchievementUpdate
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/achievements", tags=["Achievements"])


@router.get("")
async def get_achievements(current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = await db.achievements.find({"user_id": current_user["id"]}).sort("date", -1).to_list(200)
    return serialize(docs)


@router.post("", status_code=201)
async def add_achievement(body: AchievementCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "title": body.title,
        "description": body.description,
        "date": body.date,
        "created_at": datetime.utcnow(),
    }
    result = await db.achievements.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.put("/{ach_id}")
async def update_achievement(ach_id: str, body: AchievementUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    result = await db.achievements.update_one(
        {"_id": ObjectId(ach_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Achievement not found")
    updated = await db.achievements.find_one({"_id": ObjectId(ach_id)})
    return serialize(updated)


@router.delete("/{ach_id}", status_code=204)
async def delete_achievement(ach_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.achievements.delete_one({"_id": ObjectId(ach_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Achievement not found")
