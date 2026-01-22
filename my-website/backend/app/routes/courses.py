from typing import List, Optional
from fastapi import APIRouter, Depends, status, HTTPException
from beanie import PydanticObjectId
from app.services.courses import CourseService
from app.schemas.courses import CourseCreate, CourseUpdate, CourseOut
from app.models.users import User
from app.dependencies.auth import get_current_admin_user, get_current_active_user, get_optional_user

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.get("/", response_model=List[CourseOut])
async def get_courses(current_user: Optional[User] = Depends(get_optional_user)):
    """List all courses"""
    include_inactive = current_user.is_admin if current_user else False
    courses = await CourseService.get_all_courses(include_inactive=include_inactive)
    for course in courses:
        course.modules = [] # Hide modules in list view
    return courses

@router.get("/{course_id}", response_model=CourseOut)
async def get_course(course_id: PydanticObjectId):
    """Get specific course details"""
    course = await CourseService.get_course(course_id, fetch_videos=True)
    # Strip video URLs for public view
    if course.modules:
        for mod in course.modules:
            mod.video_url = None
    return course

@router.get("/{course_id}/content", response_model=CourseOut)
async def get_course_content(
    course_id: PydanticObjectId,
    current_user: User = Depends(get_current_active_user)
):
    """Get course with full content (modules) if user has access"""
    has_access = await CourseService.check_course_access(course_id, current_user.id)
    if not has_access:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="You do not have access to this course. Please enroll first."
        )
    return await CourseService.get_course(course_id, fetch_videos=True)

@router.post("/", response_model=CourseOut, status_code=status.HTTP_201_CREATED)
async def create_course(
    data: CourseCreate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Create a new course"""
    return await CourseService.create_course(data)

@router.patch("/{course_id}", response_model=CourseOut)
async def update_course(
    course_id: PydanticObjectId,
    data: CourseUpdate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Update a course"""
    return await CourseService.update_course(course_id, data)

@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(
    course_id: PydanticObjectId,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Delete a course"""
    await CourseService.delete_course(course_id)
