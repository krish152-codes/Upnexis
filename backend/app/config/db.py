# backend/app/config/db.py
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    MONGO_URI: str = "mongodb://localhost:27017/upnexis"
    JWT_SECRET: str = "change_this_secret_in_production"
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080
    # Adzuna Job API — free keys at: https://developer.adzuna.com/
    ADZUNA_APP_ID: str = ""
    ADZUNA_APP_KEY: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
client: AsyncIOMotorClient = None
db = None


async def connect_db():
    global client, db
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client.get_default_database()
    await db.users.create_index("email", unique=True)
    await db.tasks.create_index("user_id")
    await db.skills.create_index("user_id")
    await db.domains.create_index("user_id")
    await db.projects.create_index("user_id")
    await db.certificates.create_index("user_id")
    await db.achievements.create_index("user_id")
    await db.social_links.create_index("user_id")
    await db.notifications.create_index("user_id")
    await db.resumes.create_index("user_id", unique=True)
    print("✅ Connected to MongoDB — Upnexis Universal Platform v2.1")


async def close_db():
    global client
    if client:
        client.close()


def get_db():
    return db