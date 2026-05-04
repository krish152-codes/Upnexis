from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class ProficiencyLevel(str, Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"
    expert = "expert"


class SkillCreate(BaseModel):
    name: str
    domain: str
    proficiency: ProficiencyLevel
    technologies: List[str] = []


class SkillUpdate(BaseModel):
    name: Optional[str] = None
    domain: Optional[str] = None
    proficiency: Optional[ProficiencyLevel] = None
    technologies: Optional[List[str]] = None
