from typing import List
from fastapi import APIRouter, Depends, status
from app.services.interest import InterestService
from app.schemas.interest import InterestCreate, InterestOut, InterestUpdate
from app.models.users import User
from app.models.interest import InterestStatus
from app.dependencies.auth import get_current_active_user

from app.services.user_profile import UserProfileService

router = APIRouter(prefix="/interests", tags=["Interests"])

@router.post("/", response_model=InterestOut, status_code=status.HTTP_201_CREATED)
async def send_interest(
    data: InterestCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Send an interest request to another user"""
    interest = await InterestService.send_interest(current_user, data)
    
    fid = interest.from_user.id if hasattr(interest.from_user, 'id') else interest.from_user.ref.id
    tid = interest.to_user.id if hasattr(interest.to_user, 'id') else interest.to_user.ref.id
    
    from_profile = await UserProfileService.get_profile_mini(fid)
    to_profile = await UserProfileService.get_profile_mini(tid)
    
    return InterestOut(
        _id=str(interest.id),
        from_user_id=str(fid),
        to_user_id=str(tid),
        from_profile=from_profile,
        to_profile=to_profile,
        status=interest.status,
        message=interest.message,
        sent_at=interest.sent_at,
        created_at=interest.created_at
    )

@router.get("/sent", response_model=List[InterestOut])
async def get_sent_interests(current_user: User = Depends(get_current_active_user)):
    """Get interests sent by me"""
    interests = await InterestService.get_sent_interests(current_user)
    out = []
    for i in interests:
        if not i.from_user or not i.to_user:
             continue
        fid = i.from_user.id if hasattr(i.from_user, 'id') else i.from_user.ref.id
        tid = i.to_user.id if hasattr(i.to_user, 'id') else i.to_user.ref.id
        from_profile = await UserProfileService.get_profile_mini(fid)
        to_profile = await UserProfileService.get_profile_mini(tid)
        out.append(InterestOut(
            _id=str(i.id),
            from_user_id=str(fid),
            to_user_id=str(tid),
            from_profile=from_profile,
            to_profile=to_profile,
            status=i.status,
            message=i.message,
            sent_at=i.sent_at,
            responded_at=i.responded_at,
            created_at=i.created_at
        ))
    return out

@router.get("/received", response_model=List[InterestOut])
async def get_received_interests(current_user: User = Depends(get_current_active_user)):
    """Get interests received by me"""
    interests = await InterestService.get_received_interests(current_user)
    out = []
    for i in interests:
        if not i.from_user or not i.to_user:
             continue
        fid = i.from_user.id if hasattr(i.from_user, 'id') else i.from_user.ref.id
        tid = i.to_user.id if hasattr(i.to_user, 'id') else i.to_user.ref.id
        from_profile = await UserProfileService.get_profile_mini(fid)
        to_profile = await UserProfileService.get_profile_mini(tid)
        out.append(InterestOut(
            _id=str(i.id),
            from_user_id=str(fid),
            to_user_id=str(tid),
            from_profile=from_profile,
            to_profile=to_profile,
            status=i.status,
            message=i.message,
            sent_at=i.sent_at,
            responded_at=i.responded_at,
            created_at=i.created_at
        ))
    return out

@router.patch("/{interest_id}/respond", response_model=InterestOut)
async def respond_interest(
    interest_id: str,
    status_update: InterestStatus,
    current_user: User = Depends(get_current_active_user)
):
    """Accept/Reject an interest"""
    interest = await InterestService.respond_to_interest(interest_id, current_user, status_update)
    fid = interest.from_user.id if hasattr(interest.from_user, 'id') else interest.from_user.ref.id
    tid = interest.to_user.id if hasattr(interest.to_user, 'id') else interest.to_user.ref.id
    return InterestOut(
        _id=str(interest.id),
        from_user_id=str(fid),
        to_user_id=str(tid),
        status=interest.status,
        message=interest.message,
        sent_at=interest.sent_at,
        responded_at=interest.responded_at,
        created_at=interest.created_at
    )
