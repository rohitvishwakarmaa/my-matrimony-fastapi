from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from beanie import PydanticObjectId
from app.models.shortlist import ShortlistCategory
from app.schemas.user_profile import ProfileMini

class ShortlistBase(BaseModel):
    target_user_id: PydanticObjectId
    category: ShortlistCategory = ShortlistCategory.interested
    notes: Optional[str] = None

class ShortlistCreate(ShortlistBase):
    pass

class ShortlistUpdate(BaseModel):
    category: Optional[ShortlistCategory] = None
    notes: Optional[str] = None

class ShortlistOut(ShortlistBase):
    id: str = Field(alias="_id")
    user_id: str
    target_profile: Optional[ProfileMini] = None
    added_at: datetime
    created_at: datetime

    class Config:
        populate_by_name = True
