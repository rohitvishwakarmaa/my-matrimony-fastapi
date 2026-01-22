from typing import List
from fastapi import APIRouter, Depends, status
from app.services.center import CenterService
from app.schemas.center import CenterCreate, CenterUpdate, CenterOut
from app.models.users import User
from app.dependencies.auth import get_current_admin_user

router = APIRouter(prefix="/centers", tags=["Centers"])

@router.get("/", response_model=List[CenterOut])
async def get_centers():
    """List all centers"""
    return await CenterService.get_all_centers()

@router.get("/{center_id}", response_model=CenterOut)
async def get_center(center_id: str):
    """Get specific center details"""
    return await CenterService.get_center(center_id)

@router.post("/", response_model=CenterOut, status_code=status.HTTP_201_CREATED)
async def create_center(
    data: CenterCreate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Create a new center"""
    return await CenterService.create_center(data)

@router.patch("/{center_id}", response_model=CenterOut)
async def update_center(
    center_id: str,
    data: CenterUpdate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Update a center"""
    return await CenterService.update_center(center_id, data)

@router.delete("/{center_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_center(
    center_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Delete a center"""
    await CenterService.delete_center(center_id)
