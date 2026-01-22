from typing import List
from fastapi import HTTPException, status
from beanie import PydanticObjectId, operators

from app.models.interest import Interest, InterestStatus
from app.models.users import User, UserStatus
from app.schemas.interest import InterestCreate, InterestUpdate

class InterestService:
    @staticmethod
    async def send_interest(from_user: User, data: InterestCreate) -> Interest:
        if from_user.status != UserStatus.active:
            raise HTTPException(status_code=403, detail="Your profile must be approved to send interests")

        to_user = await User.get(data.to_user_id)
        if not to_user:
            raise HTTPException(status_code=404, detail="Target user not found")
            
        if to_user.status != UserStatus.active:
            raise HTTPException(status_code=403, detail="Target user is not currently active")

        if from_user.id == to_user.id:
            raise HTTPException(status_code=400, detail="Cannot send interest to yourself")

        # Check dupes
        existing = await Interest.find_one(
            Interest.from_user.id == from_user.id,
            Interest.to_user.id == to_user.id
        )
        if existing:
            raise HTTPException(status_code=409, detail="Interest already sent")

        interest = Interest(
            from_user=from_user,
            to_user=to_user,
            message=data.message,
            status=InterestStatus.sent
        )
        await interest.insert()
        return interest

    @staticmethod
    async def get_sent_interests(user: User) -> List[Interest]:
        return await Interest.find(Interest.from_user.id == user.id, fetch_links=True).to_list()

    @staticmethod
    async def get_received_interests(user: User) -> List[Interest]:
        return await Interest.find(Interest.to_user.id == user.id, fetch_links=True).to_list()

    @staticmethod
    async def respond_to_interest(interest_id: str, to_user: User, status_update: InterestStatus) -> Interest:
        interest = await Interest.get(PydanticObjectId(interest_id), fetch_links=True)
        if not interest:
            raise HTTPException(status_code=404, detail="Interest not found")
        
        if interest.to_user.id != to_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to respond to this interest")

        interest.status = status_update
        from datetime import datetime
        interest.responded_at = datetime.utcnow()
        await interest.save()
        return interest
