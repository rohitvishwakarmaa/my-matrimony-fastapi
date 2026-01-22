from typing import List
from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.models.shortlist import Shortlist
from app.models.users import User
from app.models.user_profile import UserProfile
from app.schemas.shortlist import ShortlistCreate, ShortlistUpdate

class ShortlistService:
    @staticmethod
    async def add_to_shortlist(user: User, data: ShortlistCreate) -> Shortlist:
        target_user = await User.get(data.target_user_id)
        if not target_user:
            raise HTTPException(status_code=404, detail="Target user not found")
            
        if target_user.status != "active":
             raise HTTPException(status_code=400, detail="Target user is not active/approved")

        if user.id == target_user.id:
             raise HTTPException(status_code=400, detail="Cannot shortlist yourself")

        existing = await Shortlist.find_one(
            Shortlist.user.id == user.id,
            Shortlist.target_user.id == target_user.id
        )
        if existing:
            # Update existing instead of error? Let's error for now as per "Add" semantics
            raise HTTPException(status_code=409, detail="User already in shortlist")

        item = Shortlist(
            user=user,
            target_user=target_user,
            category=data.category,
            notes=data.notes
        )
        await item.insert()
        return item

    @staticmethod
    async def get_my_shortlist(user: User) -> List[Shortlist]:
        return await Shortlist.find(Shortlist.user.id == user.id, fetch_links=True).to_list()

    @staticmethod
    async def remove_from_shortlist(shortlist_id: str, user: User) -> None:
        item = await Shortlist.get(PydanticObjectId(shortlist_id))
        if not item:
            raise HTTPException(status_code=404, detail="Shortlist item not found")
        
        if item.user.id != user.id:
            raise HTTPException(status_code=403, detail="Not authorized")
            
        await item.delete()
