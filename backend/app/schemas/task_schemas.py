from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class TaskStatus(str, Enum):
    not_started = "not-started"
    in_progress = "in-progress"
    completed = "completed"


class TaskDifficulty(str, Enum):
    easy = "easy"
    medium = "medium"
    hard = "hard"


class TaskCreate(BaseModel):
    title: str
    description: str
    difficulty: TaskDifficulty
    domain: str
    skills: List[str] = []
    technologies: List[str] = []
    outcome: str = ""
    estimated_time: Optional[str] = None
    goal_type: Optional[str] = "learning"
    notes: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    difficulty: Optional[TaskDifficulty] = None
    status: Optional[TaskStatus] = None
    outcome: Optional[str] = None
    notes: Optional[str] = None


class TaskStatusUpdate(BaseModel):
    status: TaskStatus


class TestAnswer(BaseModel):
    question_index: int
    answer: str


class TestSubmit(BaseModel):
    task_id: str
    answers: List[str]
