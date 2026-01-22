from datetime import datetime
from typing import Optional
from enum import Enum
from beanie import Document, Link
from pydantic import Field
from app.models.users import User

class ShortlistCategory(str, Enum):
    interested = "interested"
    maybe = "maybe"
    no_interest = "no_interest"

class Shortlist(Document):
    user: Link[User]
    target_user: Link[User]
    category: ShortlistCategory = ShortlistCategory.interested
    notes: Optional[str] = None
    added_at: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "shortlists"
