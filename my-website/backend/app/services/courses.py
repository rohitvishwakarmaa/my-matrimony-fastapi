from typing import List
from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.models.courses import Course, CourseVideo
from app.models.purchase import Purchase, PurchaseStatus
from app.schemas.courses import CourseCreate, CourseUpdate

class CourseService:
    @staticmethod
    async def create_course(data: CourseCreate) -> Course:
        course_data = data.model_dump(exclude={"modules"})
        course = Course(**course_data)
        if data.modules:
            course.module_count = len(data.modules)
        await course.insert()
        
        # Save modules separately
        if data.modules:
            for i, mod in enumerate(data.modules):
                video = CourseVideo(
                    course_id=course.id,
                    title=mod.title,
                    description=mod.description,
                    video_url=mod.video_url,
                    order=mod.order or i,
                    duration=getattr(mod, 'duration', None)
                )
                await video.insert()
        
        return course

    @staticmethod
    async def get_all_courses(include_inactive: bool = False) -> List[Course]:
        if include_inactive:
            return await Course.find_all().to_list()
        return await Course.find(Course.is_active == True).to_list()

    @staticmethod
    async def get_course(course_id: PydanticObjectId, fetch_videos: bool = False) -> Course:
        course = await Course.get(course_id)
        if not course:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
        
        if fetch_videos:
            videos = await CourseVideo.find(CourseVideo.course_id == course_id).sort(+CourseVideo.order).to_list()
            # We temporarily attach videos to the course object for consumption by schemas 
            course.modules = videos 
        return course

    @staticmethod
    async def update_course(course_id: PydanticObjectId, data: CourseUpdate) -> Course:
        course = await CourseService.get_course(course_id)
        
        update_data = data.model_dump(exclude_unset=True, exclude={"modules"})
        if update_data:
            await course.set(update_data)
            
        if data.modules is not None:
            # Simple approach: clear and recreation for modules
            await CourseVideo.find(CourseVideo.course_id == course_id).delete()
            course.module_count = len(data.modules)
            await course.save()
            
            for i, mod in enumerate(data.modules):
                video = CourseVideo(
                    course_id=course.id,
                    title=mod.title,
                    description=mod.description,
                    video_url=mod.video_url,
                    order=mod.order or i,
                    duration=getattr(mod, 'duration', None)
                )
                await video.insert()
                
        return course

    @staticmethod
    async def delete_course(course_id: PydanticObjectId) -> None:
        course = await CourseService.get_course(course_id)
        await CourseVideo.find(CourseVideo.course_id == course_id).delete()
        await course.delete()

    @staticmethod
    async def check_course_access(course_id: PydanticObjectId, user_id: PydanticObjectId) -> bool:
        course = await Course.get(course_id)
        if not course:
            return False
        
        if course.access_type == "free":
            return True
            
        purchase = await Purchase.find_one(
            Purchase.user.id == user_id,
            Purchase.item_type == "course",
            (Purchase.course.id == course_id) | (Purchase.item_id == course_id),
            Purchase.payment_status == PurchaseStatus.paid
        )
        return purchase is not None
