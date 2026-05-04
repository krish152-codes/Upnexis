from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from app.config.db import get_db
from app.schemas.misc_schemas import SocialLinkCreate, SocialLinkUpdate
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/social", tags=["Social Links"])


@router.get("")
async def get_social_links(current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = await db.social_links.find({"user_id": current_user["id"]}).to_list(20)
    return serialize(docs)


@router.post("", status_code=201)
async def add_social_link(body: SocialLinkCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "platform": body.platform,
        "url": body.url,
        "include_in_resume": body.include_in_resume,
        "created_at": datetime.utcnow(),
    }
    result = await db.social_links.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.put("/{link_id}")
async def update_social_link(link_id: str, body: SocialLinkUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    result = await db.social_links.update_one(
        {"_id": ObjectId(link_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Social link not found")
    updated = await db.social_links.find_one({"_id": ObjectId(link_id)})
    return serialize(updated)


@router.delete("/{link_id}", status_code=204)
async def delete_social_link(link_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.social_links.delete_one({"_id": ObjectId(link_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Social link not found")
