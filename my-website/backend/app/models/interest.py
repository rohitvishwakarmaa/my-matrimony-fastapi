from datetime import datetime
from typing import Optional
from enum import Enum
from beanie import Document, Link
from pydantic import Field
from app.models.users import User

class InterestStatus(str, Enum):
    sent = "sent"
    accepted = "accepted"
    rejected = "rejected"
    withdrawn = "withdrawn"

class Interest(Document):
    from_user: Link[User]
    to_user: Link[User]
    status: InterestStatus = InterestStatus.sent
    message: Optional[str] = None
    sent_at: datetime = Field(default_factory=datetime.utcnow)
    responded_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "interests"
