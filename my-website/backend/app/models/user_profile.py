from datetime import datetime, date
from typing import Optional, List
from enum import Enum
from beanie import Document, Link, PydanticObjectId
from pydantic import Field
from app.models.users import User
from app.models.center import Center

class Gender(str, Enum):
    male = "male"
    female = "female"
    other = "other"

class UserProfile(Document):
    user: Link[User]
    full_name: Optional[str] = None
    profile_photo_url: Optional[str] = None
    bio: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    is_initiated: bool = False
    initiated_name: Optional[str] = None
    chanting_round: Optional[int] = None
    guru_name: Optional[str] = None
    counselor_name: Optional[str] = None
    center: Optional[Link[Center]] = None
    center_name: Optional[str] = None # Text backup until Center linking is fully enforced
    center_manager_name: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    location: Optional[str] = None
    
    # New Matchmaking Fields
    height: Optional[str] = None
    marital_status: Optional[str] = None
    religion: Optional[str] = "Hindu"
    caste: Optional[str] = None
    country: Optional[str] = "India"
    state: Optional[str] = None
    district_city: Optional[str] = None
    manglik_status: Optional[str] = None
    annual_income: Optional[str] = None
    diet: Optional[str] = "Vegetarian"
    is_connected_with_iskcon: bool = True

    gallery_photos: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @property
    def user_id(self) -> PydanticObjectId:
        """Helper to get user ID from the link for serialization"""
        if isinstance(self.user, Link):
            return self.user.ref.id
        return self.user.id

    class Settings:
        name = "user_profiles"
        indexes = [
            [("user.id", 1)],
            [("gender", 1)],
            [("religion", 1)],
            [("marital_status", 1)],
            [("location", "text")],
            [("center_name", 1)],
        ]

    async def save(self, *args, **kwargs):
        self.updated_at = datetime.utcnow()
        await super().save(*args, **kwargs)
