from pydantic import BaseModel
from typing import Optional
from enum import Enum


class CertificateCreate(BaseModel):
    title: str
    issuer: str
    date: str
    credential_url: Optional[str] = ""


class CertificateUpdate(BaseModel):
    title: Optional[str] = None
    issuer: Optional[str] = None
    date: Optional[str] = None
    credential_url: Optional[str] = None


class AchievementCreate(BaseModel):
    title: str
    description: str
    date: str


class AchievementUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None


class SocialPlatform(str, Enum):
    github = "github"
    linkedin = "linkedin"
    twitter = "twitter"
    instagram = "instagram"
    portfolio = "portfolio"
    other = "other"


class SocialLinkCreate(BaseModel):
    platform: SocialPlatform
    url: str
    include_in_resume: bool = True


class SocialLinkUpdate(BaseModel):
    platform: Optional[SocialPlatform] = None
    url: Optional[str] = None
    include_in_resume: Optional[bool] = None


class AITaskRequest(BaseModel):
    domain: str
    skill_level: str = "intermediate"
    goal_type: str = "learning"
    skills: list[str] = []
    technologies: list[str] = []


class AITestRequest(BaseModel):
    domain: str
    task_id: str
    task_title: str
    difficulty: str = "medium"
    skills: list[str] = []


class AIExplainRequest(BaseModel):
    concept: str
    domain: str
    level: str = "intermediate"
