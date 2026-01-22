from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from beanie import PydanticObjectId
from app.schemas.user_profile import UserProfileCreate, UserProfileUpdate, UserProfileOut
from app.services.user_profile import UserProfileService
from app.dependencies.auth import get_current_active_user, get_optional_user
from app.schemas.user_profile import BulkProfileItem
from app.models.users import User

router = APIRouter(tags=["User Profiles"])

@router.post("/users/{user_id}/profile", response_model=UserProfileOut)
async def create_user_profile(
    user_id: PydanticObjectId, 
    profile_in: UserProfileCreate,
    current_user: User = Depends(get_current_active_user)
):
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to create profile for another user")
    profile = await UserProfileService.create_profile(user_id, profile_in)
    return await get_user_profile(user_id, current_user)

@router.post("/bulk", response_model=dict) # Using dict as response model to handle dynamic structure or use BulkProfileResponse
async def bulk_create_profiles(
    profiles_in: List[BulkProfileItem],
    current_user: User = Depends(get_current_active_user)
):
    from app.schemas.user_profile import BulkProfileItem, BulkProfileResponse
    
    if not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to perform bulk operations")
    
    return await UserProfileService.bulk_create_profiles(profiles_in)


from typing import List, Optional
from fastapi import Query

@router.get("/search", response_model=List[UserProfileOut])
async def search_profiles(
    gender: Optional[str] = None,
    location: Optional[str] = None,
    is_initiated: Optional[bool] = None,
    center_name: Optional[str] = None,
    education: Optional[str] = None,
    occupation: Optional[str] = None,
    # New Filter Params
    min_age: Optional[int] = None,
    max_age: Optional[int] = None,
    height: Optional[str] = None,
    marital_status: Optional[str] = None,
    religion: Optional[str] = None,
    caste: Optional[str] = None,
    country: Optional[str] = None,
    state: Optional[str] = None,
    district_city: Optional[str] = None,
    manglik_status: Optional[str] = None,
    is_connected_with_iskcon: Optional[bool] = None,
    current_user: Optional[User] = Depends(get_optional_user)
):
    """
    Search approved profiles.
    - Admins see all profiles.
    - Active users see all approved profiles.
    - Guests see all approved profiles (frontend will mask details).
    """
    # If authenticated but NOT active and NOT admin, they are restricted
    if current_user and current_user.status != "active" and not current_user.is_admin:
         raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Approval required to search profiles")

    # If guest, we use a dummy system user or handle in service
    search_requester = current_user
    if not search_requester:
        # Create a mock user for the service logic or adjust service
        pass

    profiles = await UserProfileService.search_profiles(
        search_requester, 
        gender=gender, 
        location=location,
        is_initiated=is_initiated,
        center_name=center_name,
        education=education,
        occupation=occupation,
        min_age=min_age,
        max_age=max_age,
        height=height,
        marital_status=marital_status,
        religion=religion,
        caste=caste,
        country=country,
        state=state,
        district_city=district_city,
        manglik_status=manglik_status,
        is_connected_with_iskcon=is_connected_with_iskcon
    )
    
    out_list = []
    for p in profiles:
        # Use property to get user_id properly from Link
        out_list.append(
            UserProfileOut(
                **p.model_dump(exclude={"user", "id"}),
                user_id=p.user_id,
                _id=p.id
            )
        )
    return out_list

@router.get("/users/{user_id}/profile", response_model=UserProfileOut)
async def get_user_profile(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_active_user)
):
    # Logic:
    # 1. User can view their own profile (always)
    # 2. Admin can view anyone
    # 3. Active User can view OTHER Active User
    
    # Check if target user exists and is active
    target_user = await User.get(user_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    is_owner = (current_user.id == user_id)
    is_admin = current_user.is_admin
    is_target_active = (target_user.status == "active")
    is_requester_active = (current_user.status == "active")

    if is_owner or is_admin:
        # Allowed
        pass
    elif is_requester_active and is_target_active:
        # Allowed (Both Active)
        pass
    else:
        # Forbidden
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this profile")
    
    profile = await UserProfileService.get_profile_by_user_id(user_id)
    
    # Safely convert to dict
    profile_dict = profile.dict()
    # Remove problematic fields before passing to constructor
    for field in ["user", "id", "_id"]:
        profile_dict.pop(field, None)
    
    return UserProfileOut(
        **profile_dict,
        user_id=profile.user_id,
        email=target_user.email,
        phone_number=target_user.phone_number,
        _id=profile.id
    )

@router.put("/users/{user_id}/profile", response_model=UserProfileOut)
async def update_user_profile(
    user_id: PydanticObjectId, 
    profile_in: UserProfileUpdate,
    current_user: User = Depends(get_current_active_user)
):
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this profile")
    
    profile = await UserProfileService.update_profile(user_id, profile_in)
    
    # Populate contact info for the response
    target_user = await User.get(user_id)
    
    profile_dict = profile.dict()
    for field in ["user", "id", "_id"]:
        profile_dict.pop(field, None)
    
    return UserProfileOut(
        **profile_dict,
        user_id=profile.user_id,
        email=target_user.email,
        phone_number=target_user.phone_number,
        _id=profile.id
    )

@router.delete("/users/{user_id}/profile")
async def delete_user_profile(
    user_id: PydanticObjectId,
    current_user: User = Depends(get_current_active_user)
):
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this profile")
    return await UserProfileService.delete_profile(user_id)
