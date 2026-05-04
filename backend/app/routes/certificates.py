from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from app.config.db import get_db
from app.schemas.misc_schemas import CertificateCreate, CertificateUpdate
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/certificates", tags=["Certificates"])


@router.get("")
async def get_certificates(current_user: dict = Depends(get_current_user)):
    db = get_db()
    docs = await db.certificates.find({"user_id": current_user["id"]}).sort("date", -1).to_list(200)
    return serialize(docs)


@router.post("", status_code=201)
async def add_certificate(body: CertificateCreate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    doc = {
        "user_id": current_user["id"],
        "title": body.title,
        "issuer": body.issuer,
        "date": body.date,
        "credential_url": body.credential_url,
        "created_at": datetime.utcnow(),
    }
    result = await db.certificates.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)


@router.put("/{cert_id}")
async def update_certificate(cert_id: str, body: CertificateUpdate, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    result = await db.certificates.update_one(
        {"_id": ObjectId(cert_id), "user_id": current_user["id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Certificate not found")
    updated = await db.certificates.find_one({"_id": ObjectId(cert_id)})
    return serialize(updated)


@router.delete("/{cert_id}", status_code=204)
async def delete_certificate(cert_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    result = await db.certificates.delete_one({"_id": ObjectId(cert_id), "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Certificate not found")
