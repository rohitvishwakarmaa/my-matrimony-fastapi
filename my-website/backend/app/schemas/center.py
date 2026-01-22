from typing import Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

class CenterBase(BaseModel):
    center_name: str
    city: str
    state: str
    country: str
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None

class CenterCreate(CenterBase):
    pass

class CenterUpdate(BaseModel):
    center_name: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None

from beanie import PydanticObjectId

class CenterOut(CenterBase):
    id: PydanticObjectId = Field(alias="_id")
    created_at: datetime

    class Config:
        populate_by_name = True
