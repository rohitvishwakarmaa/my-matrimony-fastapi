from typing import List, Optional
from app.models.users import User, UserStatus
from app.schemas.users import UserCreate, UserUpdate
from app.core.security import get_password_hash, verify_password
from fastapi import HTTPException
from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

class UserService:
    @staticmethod
    async def create_user(user_in: UserCreate) -> User:
        # Use a transaction-like approach (though MongoDB transactions require replica sets)
        # We'll rely on unique indexes for the user document itself.
        
        hashed_password = get_password_hash(user_in.password)
        # Normalize inputs
        email_normalized = str(user_in.email).lower().strip()
        phone_normalized = str(user_in.phone_number).strip() if user_in.phone_number else None
        
        new_user = User(
            email=email_normalized,
            phone_number=phone_normalized,
            password_hash=hashed_password,
            status=UserStatus.pending_approval, # Always default to pending
            is_admin=False # Always default to False for public registration
        )
        
        try:
            await new_user.create()
        except DuplicateKeyError:
             # Just a generic message to avoid leaking which field (email vs phone) if we want to be super secure, 
             # but practically user needs to know. Checking which key failed is complex in Beanie/Motor without parsing strings.
             # We'll do a quick check to give a helpful error.
             if await User.find_one(User.email == user_in.email):
                 raise HTTPException(status_code=409, detail="Email already registered")
             if await User.find_one(User.phone_number == user_in.phone_number):
                 raise HTTPException(status_code=409, detail="Phone number already registered")
             raise HTTPException(status_code=409, detail="User with this credential already exists")

        # Initialize dependent collections
        # 1. Stats
        from app.models.devotee_stats import DevoteeStats
        await DevoteeStats(user=new_user).insert()
        
        # 2. Admin Approval Request
        from app.models.admin_approval import AdminApproval
        await AdminApproval(user_id=new_user.id).insert()

        # 3. Auto-Create User Profile with all provided details
        from app.models.user_profile import UserProfile
        
        # Extract profile-related fields from user_in
        profile_data = {
            "full_name": user_in.full_name,
            "profile_photo_url": user_in.profile_photo_url,
            "bio": user_in.bio,
            "date_of_birth": user_in.date_of_birth,
            "gender": user_in.gender,
            "is_initiated": user_in.is_initiated,
            "initiated_name": user_in.initiated_name,
            "chanting_round": user_in.chanting_round,
            "guru_name": user_in.guru_name,
            "counselor_name": user_in.counselor_name,
            "center_name": user_in.center_name,
            "center_manager_name": user_in.center_manager_name,
            "education": user_in.education,
            "occupation": user_in.occupation,
            "location": user_in.location
        }
        
        profile = UserProfile(
            user=new_user,
            **profile_data
        )
        await profile.create()

        return new_user

    @staticmethod
    async def get_user_by_id(user_id: PydanticObjectId) -> User:
        user = await User.get(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return user

    @staticmethod
    async def get_users(skip: int = 0, limit: int = 20) -> List[User]:
        return await User.find_all().skip(skip).limit(limit).to_list()

    @staticmethod
    async def update_user(user_id: PydanticObjectId, user_in: UserUpdate) -> User:
        user = await UserService.get_user_by_id(user_id)
        
        update_data = user_in.model_dump(exclude_unset=True)
        
        # Security: Prevent updating sensitive fields via this generic method if exposed publicly
        if "is_admin" in update_data:
            del update_data["is_admin"]
        if "status" in update_data:
            del update_data["status"]

        if "password" in update_data:
            update_data["password_hash"] = get_password_hash(update_data.pop("password"))
        
        await user.update({"$set": update_data})
        return user

    @staticmethod
    async def delete_user(user_id: PydanticObjectId):
        user = await UserService.get_user_by_id(user_id)
        await user.delete()
        return {"message": "User deleted successfully"}

    @staticmethod
    async def update_user_status(user_id: PydanticObjectId, status: UserStatus) -> User:
        user = await UserService.get_user_by_id(user_id)
        user.status = status
        await user.save()
        return user
