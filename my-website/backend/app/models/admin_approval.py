from datetime import datetime
from typing import Optional
from enum import Enum
from beanie import Document, Link
from pydantic import Field
from app.models.users import User

class ApprovalStatus(str, Enum):
    approved = "approved"
    rejected = "rejected"
    pending = "pending"

from beanie import PydanticObjectId

class AdminApproval(Document):
    user_id: PydanticObjectId
    user_snapshot: Optional[dict] = None # Optional: Store snapshot of user data for history
    approved_by_admin: Optional[Link[User]] = None
    approval_status: ApprovalStatus = ApprovalStatus.pending
    rejection_reason: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "admin_approvals"
