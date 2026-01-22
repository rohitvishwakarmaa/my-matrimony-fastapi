from fastapi import APIRouter, Depends, Query, HTTPException, status
from app.services.users import UserService
from app.schemas.users import UserCreate, UserUpdate, UserOut
from app.dependencies.auth import get_current_active_user, get_current_admin_user
from app.models.users import User
from typing import List
from beanie import PydanticObjectId

router = APIRouter(prefix="/users", tags=["Users"])

@router.post("/", response_model=UserOut)
async def create_user(user_in: UserCreate):
    return await UserService.create_user(user_in)

@router.get("/me", response_model=UserOut)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    """
    Get current user.
    """
    return current_user

@router.get("/{user_id}", response_model=UserOut)
async def get_user(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_active_user)
):
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    return await UserService.get_user_by_id(user_id)

@router.get("/", response_model=List[UserOut])
async def list_users(
    skip: int = Query(0), 
    limit: int = Query(20),
    current_user: User = Depends(get_current_admin_user)
):
    return await UserService.get_users(skip=skip, limit=limit)

@router.put("/{user_id}", response_model=UserOut)
async def update_user(
    user_id: PydanticObjectId, 
    user_in: UserUpdate,
    current_user: User = Depends(get_current_active_user)
):
    if current_user.id != user_id and not current_user.is_admin:
         raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    return await UserService.update_user(user_id, user_in)

@router.delete("/{user_id}")
async def delete_user(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_active_user)
):
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    return await UserService.delete_user(user_id)

@router.patch("/{user_id}/activate", response_model=UserOut)
async def activate_user(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_admin_user)
):
    from app.models.users import UserStatus
    return await UserService.update_user_status(user_id, UserStatus.active)

@router.patch("/{user_id}/deactivate", response_model=UserOut)
async def deactivate_user(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_admin_user)
):
    from app.models.users import UserStatus
    return await UserService.update_user_status(user_id, UserStatus.inactive)

@router.patch("/{user_id}/approve", response_model=UserOut)
async def approve_user(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_admin_user)
):
    from app.models.users import UserStatus
    return await UserService.update_user_status(user_id, UserStatus.active) # Approval sets to active typically
