from typing import List
from datetime import datetime
from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.models.admin_approval import AdminApproval, ApprovalStatus
from app.models.users import User, UserStatus
from app.schemas.admin_approval import ApprovalUpdate

class AdminApprovalService:
    @staticmethod
    async def request_approval(user: User) -> AdminApproval:
        # Check if already exists
        existing = await AdminApproval.find_one(AdminApproval.user_id == user.id)
        if existing:
             return existing
        
        approval = AdminApproval(user_id=user.id)
        await approval.insert()
        return approval

    @staticmethod
    async def get_pending_approvals() -> List[dict]:
        # Manual aggregation/fetch
        approvals = await AdminApproval.find(AdminApproval.approval_status == ApprovalStatus.pending).to_list()
        results = []
        for app in approvals:
            target_user = await User.get(app.user_id)
            if target_user:
                # Convert to Schema format
                app_dict = {
                    "_id": app.id,
                    "user": target_user.model_dump(by_alias=True),
                    "approved_by_admin": None, # Pending ones don't have an admin yet
                    "approval_status": app.approval_status,
                    "rejection_reason": app.rejection_reason,
                    "reviewed_at": app.reviewed_at,
                    "created_at": app.created_at
                }
                results.append(app_dict)
        return results

    @staticmethod
    async def decide_approval_by_user_id(user_id: PydanticObjectId, admin: User, data: ApprovalUpdate) -> dict:
        """Helper for the User Management panel to sync with Approval records"""
        approval = await AdminApproval.find_one(AdminApproval.user_id == user_id)
        if not approval:
            # If no record exists (older users), create one in approved/rejected state
            approval = AdminApproval(user_id=user_id)
            await approval.insert()
        
        return await AdminApprovalService.decide_approval(str(approval.id), admin, data)

    @staticmethod
    async def decide_approval(approval_id: str, admin: User, data: ApprovalUpdate) -> dict:
        approval = await AdminApproval.get(PydanticObjectId(approval_id))
        if not approval:
            raise HTTPException(status_code=404, detail="Approval request not found")

        approval.approval_status = data.approval_status
        approval.rejection_reason = data.rejection_reason
        approval.approved_by_admin = admin
        approval.reviewed_at = datetime.utcnow()
        await approval.save()

        # Sync with User Status
        target_user = await User.get(approval.user_id)
        if target_user:
            if data.approval_status == ApprovalStatus.approved:
                target_user.status = UserStatus.active
            elif data.approval_status == ApprovalStatus.rejected:
                target_user.status = UserStatus.inactive 
            await target_user.save()
            
        # Return with user populated
        return {
            "_id": approval.id,
            "user": target_user.model_dump(by_alias=True) if target_user else None,
            "approved_by_admin": admin.model_dump(by_alias=True) if admin else None,
            "approval_status": approval.approval_status,
            "rejection_reason": approval.rejection_reason,
            "reviewed_at": approval.reviewed_at,
            "created_at": approval.created_at
        }
