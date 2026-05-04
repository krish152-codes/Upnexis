from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from bson import ObjectId

from app.config.db import get_db
from app.schemas.domain_schemas import DomainCreate, DomainUpdate
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/domains", tags=["Domains"])


@router.get("")
async def get_domains(current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = await db.domains.find({"user_id": current_user["id"]}).to_list(200)
    return serialize(docs)


@router.post("", status_code=201)
async def add_domain(body: DomainCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    existing = await db.domains.find_one({"user_id": current_user["id"], "name": body.name})
    if existing:
        raise HTTPException(status_code=400, detail="Domain already added")

    doc = {
        "user_id": current_user["id"],
        "name": body.name,
        "category": body.category,
        "is_custom": body.is_custom,
        "created_at": datetime.utcnow(),
    }
    result = await db.domains.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.put("/{domain_id}")
async def update_domain(domain_id: str, body: DomainUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.domains.update_one(
        {"_id": ObjectId(domain_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Domain not found")

    updated = await db.domains.find_one({"_id": ObjectId(domain_id)})
    return serialize(updated)


@router.delete("/{domain_id}", status_code=204)
async def delete_domain(domain_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.domains.delete_one({"_id": ObjectId(domain_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Domain not found")
