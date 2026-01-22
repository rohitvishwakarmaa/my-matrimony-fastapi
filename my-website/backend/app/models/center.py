from datetime import datetime
from typing import Optional
from beanie import Document, Indexed
from pydantic import Field, EmailStr

class Center(Document):
    center_name: Indexed(str, unique=True)
    city: str
    state: str
    country: str
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "centers"
