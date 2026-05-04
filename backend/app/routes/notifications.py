from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from app.config.db import get_db
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("")
async def get_notifications(current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = await db.notifications.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(50)
    return serialize(docs)


@router.put("/{notif_id}/read")
async def mark_read(notif_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.notifications.update_one(
        {"_id": ObjectId(notif_id), "user_id": current_user["id"]},
        {"$set": {"read": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    updated = await db.notifications.find_one({"_id": ObjectId(notif_id)})
    return serialize(updated)


@router.put("/read-all")
async def mark_all_read(current_user: dict = Depends(get_current_user)):
    db = get_db()
    await db.notifications.update_many(
        {"user_id": current_user["id"], "read": False},
        {"$set": {"read": True}}
    )
    return {"message": "All notifications marked as read"}


@router.delete("/{notif_id}", status_code=204)
async def delete_notification(notif_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    await db.notifications.delete_one({"_id": ObjectId(notif_id), "user_id": current_user["id"]})
