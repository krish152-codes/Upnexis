from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from bson import ObjectId

from app.config.db import get_db
from app.schemas.auth_schemas import RegisterRequest, LoginRequest, UpdateUserRequest
from app.utils.auth import hash_password, verify_password, create_access_token, get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=201)
async def register(body: RegisterRequest):
    db = get_db()
    existing = await db.users.find_one({"email": body.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_doc = {
        "name": body.name,
        "email": body.email,
        "password": hash_password(body.password),
        "phone": body.phone,
        "location": body.location,
        "branch": body.branch,
        "year": body.year,
        "bio": body.bio,
        "headline": body.headline,
        "domains": [],
        "created_at": datetime.utcnow(),
    }
    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token({"sub": str(result.inserted_id)})
    safe_user = serialize(user_doc)
    safe_user.pop("password", None)

    return {"access_token": token, "token_type": "bearer", "user": safe_user}


@router.post("/login")
async def login(body: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": body.email})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": str(user["_id"])})
    safe_user = serialize(user)
    safe_user.pop("password", None)

    return {"access_token": token, "token_type": "bearer", "user": safe_user}


@router.get("/me")
async def me(current_user: dict = Depends(get_current_user)):
    current_user.pop("password", None)
    return current_user


@router.put("/me")
async def update_profile(body: UpdateUserRequest, current_user: dict = Depends(get_current_user)):
    db = get_db()
    update_data = {k: v for k, v in body.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    await db.users.update_one(
        {"_id": ObjectId(current_user["id"])},
        {"$set": update_data}
    )
    updated = await db.users.find_one({"_id": ObjectId(current_user["id"])})
    safe = serialize(updated)
    safe.pop("password", None)
    return safe
