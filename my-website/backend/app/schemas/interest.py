from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from beanie import PydanticObjectId
from app.models.interest import InterestStatus
from app.schemas.user_profile import ProfileMini

class InterestBase(BaseModel):
    to_user_id: PydanticObjectId
    message: Optional[str] = None

class InterestCreate(InterestBase):
    pass

class InterestUpdate(BaseModel):
    status: Optional[InterestStatus] = None
    message: Optional[str] = None

class InterestOut(BaseModel):
    id: str = Field(alias="_id")
    from_user_id: str
    to_user_id: str
    from_profile: Optional[ProfileMini] = None
    to_profile: Optional[ProfileMini] = None
    status: InterestStatus
    message: Optional[str] = None
    sent_at: datetime
    responded_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        populate_by_name = True
