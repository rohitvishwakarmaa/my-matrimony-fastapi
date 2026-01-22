from datetime import datetime
from typing import Optional
from enum import Enum
from beanie import Document, Indexed
from pydantic import Field, EmailStr

class UserStatus(str, Enum):
    active = "active"
    inactive = "inactive"
    pending_approval = "pending_approval"

class User(Document):
    email: Indexed(EmailStr, unique=True)
    phone_number: Optional[str] = Field(default=None, unique=True, sparse=True)
    password_hash: str
    status: UserStatus = UserStatus.pending_approval
    is_admin: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
        use_state_management = True

    async def save(self, *args, **kwargs):
        self.updated_at = datetime.utcnow()
        await super().save(*args, **kwargs)
