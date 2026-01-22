from fastapi import APIRouter, Depends
from app.services.devotee_stats import DevoteeStatsService
from app.schemas.devotee_stats import DevoteeStatsOut
from app.models.users import User
from app.dependencies.auth import get_current_admin_user, get_current_active_user

router = APIRouter(prefix="/stats", tags=["Devotee Stats"])

@router.get("/devotee/{user_id}", response_model=DevoteeStatsOut)
async def get_user_stats(
    user_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin: Get stats for a specific user"""
    return await DevoteeStatsService.get_stats(user_id)

@router.get("/me", response_model=DevoteeStatsOut)
async def get_my_stats(
    current_user: User = Depends(get_current_active_user)
):
    """User: Get my own stats"""
    return await DevoteeStatsService.get_stats(str(current_user.id))
