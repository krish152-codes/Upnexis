from pydantic import BaseModel
from typing import Optional


class DomainCreate(BaseModel):
    name: str
    category: str
    is_custom: bool = False


class DomainUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
