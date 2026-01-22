from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.users import UserStatus
from beanie import PydanticObjectId

class UserBase(BaseModel):
    email: EmailStr
    phone_number: Optional[str] = None
    status: Optional[UserStatus] = UserStatus.pending_approval
    is_admin: bool = False

from app.models.user_profile import Gender
from datetime import date

class UserCreate(UserBase):
    full_name: Optional[str] = None
    password: str
    
    # Profile Fields
    profile_photo_url: Optional[str] = None
    bio: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    is_initiated: bool = False
    initiated_name: Optional[str] = None
    chanting_round: Optional[int] = 0
    guru_name: Optional[str] = None
    counselor_name: Optional[str] = None
    center_name: Optional[str] = None
    center_manager_name: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    location: Optional[str] = None

    # Internal
    status: Optional[UserStatus] = None 
    is_admin: bool = False

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None
    # Remove keys that shouldn't be updated by users directly
    password: Optional[str] = None

class UserOut(UserBase):
    id: PydanticObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
