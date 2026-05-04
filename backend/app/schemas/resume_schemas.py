from pydantic import BaseModel
from typing import Optional, List


class ExperienceItem(BaseModel):
    title: str
    company: str
    location: Optional[str] = ""
    start_date: str
    end_date: Optional[str] = "Present"
    description: str


class EducationItem(BaseModel):
    degree: str
    institution: str
    location: Optional[str] = ""
    start_date: str
    end_date: Optional[str] = ""
    gpa: Optional[str] = ""


class ProjectItem(BaseModel):
    title: str
    description: str
    technologies: List[str] = []
    url: Optional[str] = ""


class ResumeUpsert(BaseModel):
    summary: Optional[str] = ""
    experience: Optional[List[ExperienceItem]] = []
    education: Optional[List[EducationItem]] = []
    projects: Optional[List[ProjectItem]] = []
    template: Optional[str] = "modern"
