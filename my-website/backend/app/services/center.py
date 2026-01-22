from typing import List, Optional

from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.models.center import Center
from app.schemas.center import CenterCreate, CenterUpdate

class CenterService:
    @staticmethod
    async def create_center(data: CenterCreate) -> Center:
        existing = await Center.find_one(Center.center_name == data.center_name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Center with this name already exists"
            )
        
        center = Center(**data.model_dump())
        await center.insert()
        return center

    @staticmethod
    async def get_all_centers() -> List[Center]:
        return await Center.find_all().to_list()

    @staticmethod
    async def get_center(center_id: str) -> Center:
        center = await Center.get(PydanticObjectId(center_id))
        if not center:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Center not found")
        return center
    
    @staticmethod
    async def update_center(center_id: str, data: CenterUpdate) -> Center:
        center = await CenterService.get_center(center_id)
        
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            return center
            
        await center.set(update_data)
        return center

    @staticmethod
    async def delete_center(center_id: str) -> None:
        center = await CenterService.get_center(center_id)
        await center.delete()
