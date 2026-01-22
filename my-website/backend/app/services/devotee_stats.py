from fastapi import HTTPException
from beanie import PydanticObjectId
from app.models.devotee_stats import DevoteeStats
from app.models.users import User

class DevoteeStatsService:
    @staticmethod
    async def get_stats(user_id: str) -> DevoteeStats:
        # Check if user exists first? Optional but safer.
        
        stats = await DevoteeStats.find_one(DevoteeStats.user.id == PydanticObjectId(user_id))
        if not stats:
            # Lazy creation: if user exists but no stats doc, create one empty?
            # Or return 404? 
            # Better UX: Create empty stats on fly if missing (lazy load pattern)
             
            user = await User.get(PydanticObjectId(user_id))
            if not user:
                 raise HTTPException(status_code=404, detail="User not found")
            
            stats = DevoteeStats(user=user)
            await stats.insert()
            
        return stats
    
    # Placeholder for update methods to be called by other services
    # e.g. async def increment_purchase(...) 
