from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.admin_approval import ApprovalStatus

class ApprovalBase(BaseModel):
    rejection_reason: Optional[str] = None

class ApprovalCreate(ApprovalBase):
    user_id: str # Explicitly request approval for a user

class ApprovalUpdate(BaseModel):
    approval_status: ApprovalStatus
    rejection_reason: Optional[str] = None

from beanie import PydanticObjectId, Link
from app.schemas.users import UserOut

class ApprovalOut(BaseModel):
    id: PydanticObjectId = Field(alias="_id")
    user: Optional[UserOut] = None 
    approved_by_admin: Optional[UserOut] = None
    approval_status: ApprovalStatus
    rejection_reason: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        populate_by_name = True
