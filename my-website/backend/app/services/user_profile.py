from typing import Optional
from beanie import PydanticObjectId, Link
from fastapi import HTTPException, status
from app.models.user_profile import UserProfile
from app.models.users import User, UserStatus
from app.schemas.user_profile import UserProfileCreate, UserProfileUpdate

class UserProfileService:
    @staticmethod
    async def search_profiles(
        current_user: Optional[User], 
        gender: str = None, 
        location: str = None,
        is_initiated: bool = None,
        center_name: str = None,
        education: str = None,
        occupation: str = None,
        min_age: int = None,
        max_age: int = None,
        height: str = None,
        marital_status: str = None,
        religion: str = None,
        caste: str = None,
        country: str = None,
        state: str = None,
        district_city: str = None,
        manglik_status: str = None,
        is_connected_with_iskcon: bool = None
    ):
        from datetime import date, timedelta
        from beanie.operators import In
        
        # 1. Find target users
        # Rules: 
        # - ONLY show user with status "active" (Approved Devotees)
        user_query = [User.status == UserStatus.active]
        
        if current_user:
            # Don't show self in matchmaking results
            user_query.append(User.id != current_user.id)
        
        target_users = await User.find(*user_query).to_list()
        target_user_ids = [u.id for u in target_users]
        
        if not target_user_ids:
            return []

        # 2. Build Query
        # Use In() operator for Link filtering
        query = [In(UserProfile.user.id, target_user_ids)]
        
        if gender:
            query.append(UserProfile.gender == gender)
        if is_initiated is not None:
            query.append(UserProfile.is_initiated == is_initiated)
        if is_connected_with_iskcon is not None:
            query.append(UserProfile.is_connected_with_iskcon == is_connected_with_iskcon)
        
        # Age filters - Only apply if they are not the default "Any" range (18-70)
        # to avoid excluding users without DOB set.
        today = date.today()
        is_default_age = (min_age == 18 and (max_age == 70 or max_age == 0))
        if not is_default_age:
            if min_age and min_age > 0:
                max_dob = date(today.year - min_age, today.month, today.day)
                query.append(UserProfile.date_of_birth <= max_dob)
            if max_age and max_age > 0:
                min_dob = date(today.year - max_age - 1, today.month, today.day) + timedelta(days=1)
                query.append(UserProfile.date_of_birth >= min_dob)

        # Exact/Regex filters for other fields
        if marital_status:
            query.append(UserProfile.marital_status == marital_status)
        if religion:
            query.append(UserProfile.religion == {"$regex": religion, "$options": "i"})
        if caste:
            query.append(UserProfile.caste == {"$regex": caste, "$options": "i"})
        if country:
            query.append(UserProfile.country == {"$regex": country, "$options": "i"})
        if state:
            query.append(UserProfile.state == {"$regex": state, "$options": "i"})
        if district_city:
            query.append(UserProfile.district_city == {"$regex": district_city, "$options": "i"})
        if manglik_status:
            query.append(UserProfile.manglik_status == manglik_status)
        if height:
            query.append(UserProfile.height == height)
        
        if location:
            query.append(UserProfile.location == {"$regex": location, "$options": "i"})
        if center_name:
            query.append(UserProfile.center_name == {"$regex": center_name, "$options": "i"})
        if education:
            query.append(UserProfile.education == {"$regex": education, "$options": "i"})
        if occupation:
            query.append(UserProfile.occupation == {"$regex": occupation, "$options": "i"})

        return await UserProfile.find(*query).to_list()

    @staticmethod
    async def get_profile_by_user_id(user_id: PydanticObjectId, fetch_links: bool = False) -> UserProfile:
        profile = await UserProfile.find_one(UserProfile.user.id == user_id, fetch_links=fetch_links)
        if not profile:
            raise HTTPException(status_code=404, detail="Profile not found for this user")
        return profile

    @staticmethod
    async def get_profile_mini(user_id: PydanticObjectId) -> Optional['ProfileMini']:
        from app.schemas.user_profile import ProfileMini
        profile = await UserProfile.find_one(UserProfile.user.id == user_id)
        if not profile:
            return None
        return ProfileMini(
            user_id=user_id,
            **profile.model_dump(exclude={"user", "id", "_id"})
        )

    @staticmethod
    async def create_profile(user_id: PydanticObjectId, profile_in: UserProfileCreate) -> UserProfile:
        user = await User.get(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail="User not found"
            )

        # Check if profile already exists
        existing_profile = await UserProfile.find_one(UserProfile.user.id == user_id)
        if existing_profile:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Profile already exists for this user"
            )

        profile = UserProfile(
            user=user,
            **profile_in.model_dump()
        )
        await profile.create()
        return profile

    @staticmethod
    async def update_profile(user_id: PydanticObjectId, profile_in: UserProfileUpdate) -> UserProfile:
        profile = await UserProfile.find_one(UserProfile.user.id == user_id)
        if not profile:
            raise HTTPException(status_code=404, detail="Profile not found")
        
        update_data = profile_in.model_dump(exclude_unset=True)
        await profile.update({"$set": update_data})
        # Fresh fetch with links for the response if needed, but the route might do it
        return profile

    @staticmethod
    async def delete_profile(user_id: PydanticObjectId):
        profile = await UserProfileService.get_profile_by_user_id(user_id)
        await profile.delete()
        return {"message": "Profile deleted successfully"}

    @staticmethod
    async def bulk_create_profiles(profiles_in: list) -> dict:
        from app.schemas.user_profile import BulkProfileItem
        
        success_count = 0
        error_count = 0
        errors = []
        created_profiles = []

        for item in profiles_in:
            try:
                # Check if user exists
                user = await User.get(item.user_id)
                if not user:
                    raise Exception(f"User {item.user_id} not found")

                # Check if profile exists
                existing_profile = await UserProfile.find_one(UserProfile.user.id == item.user_id)
                if existing_profile:
                    raise Exception(f"Profile already exists for user {item.user_id}")

                profile = UserProfile(
                    user=user,
                    **item.profile.model_dump()
                )
                await profile.create()
                success_count += 1
                created_profiles.append({"user_id": str(item.user_id), "profile_id": str(profile.id)})

            except Exception as e:
                error_count += 1
                errors.append({"user_id": str(item.user_id), "error": str(e)})

        return {
            "total": len(profiles_in),
            "success_count": success_count,
            "error_count": error_count,
            "errors": errors,
            "created_profiles": created_profiles
        }
