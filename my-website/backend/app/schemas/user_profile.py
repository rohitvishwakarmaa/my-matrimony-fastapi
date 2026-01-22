from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from datetime import date, datetime
from app.models.user_profile import Gender
from beanie import PydanticObjectId

class UserProfileBase(BaseModel):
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
    center_name: Optional[str] = None
    center_manager_name: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    location: Optional[str] = None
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
    gallery_photos: List[str] = []

class ProfileMini(UserProfileBase):
    user_id: PydanticObjectId

class UserProfileCreate(UserProfileBase):
    pass

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    profile_photo_url: Optional[str] = None
    bio: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    is_initiated: Optional[bool] = None
    initiated_name: Optional[str] = None
    chanting_round: Optional[int] = None
    guru_name: Optional[str] = None
    counselor_name: Optional[str] = None
    center_manager_name: Optional[str] = None
    center_name: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    location: Optional[str] = None
    height: Optional[str] = None
    marital_status: Optional[str] = None
    religion: Optional[str] = None
    caste: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    district_city: Optional[str] = None
    manglik_status: Optional[str] = None
    annual_income: Optional[str] = None
    diet: Optional[str] = None
    is_connected_with_iskcon: Optional[bool] = None
    gallery_photos: Optional[List[str]] = None

class BulkProfileItem(BaseModel):
    user_id: PydanticObjectId
    profile: UserProfileCreate

class BulkProfileResponse(BaseModel):
    total: int
    success_count: int
    error_count: int
    errors: List[dict] = []
    created_profiles: List[dict] = []

class UserProfileOut(UserProfileBase):
    id: PydanticObjectId = Field(alias="_id")
    user_id: PydanticObjectId
    email: Optional[str] = None
    phone_number: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True
    )
