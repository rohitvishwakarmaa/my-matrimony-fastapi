from typing import List
from fastapi import APIRouter, Depends, status, HTTPException
from app.services.shortlist import ShortlistService
from app.schemas.shortlist import ShortlistCreate, ShortlistOut
from app.models.users import User
from app.dependencies.auth import get_current_active_user

from app.services.user_profile import UserProfileService

router = APIRouter(prefix="/shortlist", tags=["Shortlist"])

@router.post("/", response_model=ShortlistOut, status_code=status.HTTP_201_CREATED)
async def add_shortlist(
    data: ShortlistCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Add a user to my shortlist"""
    # Validation 1: Requester must be active
    if current_user.status != "active" and not current_user.is_admin:
         raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Approval required to shortlist")

    item = await ShortlistService.add_to_shortlist(current_user, data)
    uid = item.user.id if hasattr(item.user, 'id') else item.user.ref.id
    tid = item.target_user.id if hasattr(item.target_user, 'id') else item.target_user.ref.id
    target_profile = await UserProfileService.get_profile_mini(tid)
    
    return ShortlistOut(
        _id=str(item.id),
        user_id=str(uid),
        target_user_id=str(tid),
        target_profile=target_profile,
        category=item.category,
        notes=item.notes,
        added_at=item.added_at,
        created_at=item.created_at
    )

@router.get("/", response_model=List[ShortlistOut])
async def get_my_shortlist(current_user: User = Depends(get_current_active_user)):
    """View my shortlist"""
    items = await ShortlistService.get_my_shortlist(current_user)
    out = []
    for item in items:
        if not item.user or not item.target_user:
             continue
        uid = item.user.id if hasattr(item.user, 'id') else item.user.ref.id
        tid = item.target_user.id if hasattr(item.target_user, 'id') else item.target_user.ref.id
        target_profile = await UserProfileService.get_profile_mini(tid)
        out.append(ShortlistOut(
            _id=str(item.id),
            user_id=str(uid),
            target_user_id=str(tid),
            target_profile=target_profile,
            category=item.category,
            notes=item.notes,
            added_at=item.added_at,
            created_at=item.created_at
        ))
    return out

@router.delete("/{shortlist_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_shortlist(
    shortlist_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Remove from shortlist"""
    await ShortlistService.remove_from_shortlist(shortlist_id, current_user)
