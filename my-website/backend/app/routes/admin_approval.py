from typing import List
from fastapi import APIRouter, Depends, status, HTTPException
from beanie import PydanticObjectId
from app.services.admin_approval import AdminApprovalService
from app.schemas.admin_approval import ApprovalOut, ApprovalUpdate
from app.models.users import User
from app.dependencies.auth import get_current_admin_user, get_current_active_user

router = APIRouter(prefix="/admin/approvals", tags=["Admin Approvals"])

@router.post("/request", response_model=ApprovalOut)
async def request_approval(current_user: User = Depends(get_current_active_user)):
    """User: Request admin approval for my account (if required flow)"""
    return await AdminApprovalService.request_approval(current_user)

@router.get("/pending", response_model=List[ApprovalOut])
async def get_pending_approvals(current_user: User = Depends(get_current_admin_user)):
    """Admin: Get all pending approval requests"""
    try:
        approvals = await AdminApprovalService.get_pending_approvals()
        print(f"DEBUG: Found {len(approvals)} pending approvals")
        if len(approvals) > 0:
             print(f"DEBUG: First approval sample: {approvals[0]}")
             # Check if user is loaded
             print(f"DEBUG: First approval user type: {type(approvals[0].user)}")
        return approvals
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"ERROR in get_pending_approvals: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/{approval_id}/decide", response_model=ApprovalOut)
async def decide_approval(
    approval_id: str,
    data: ApprovalUpdate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin: Approve or Reject a user by approval_id"""
    return await AdminApprovalService.decide_approval(approval_id, current_user, data)

@router.patch("/user/{user_id}/decide", response_model=ApprovalOut)
async def decide_approval_by_user(
    user_id: PydanticObjectId,
    data: ApprovalUpdate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin: Approve or Reject a user by user_id"""
    return await AdminApprovalService.decide_approval_by_user_id(user_id, current_user, data)
