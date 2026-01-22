from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.courses import CourseDifficulty

class CourseModuleSchema(BaseModel):
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    pdf_url: Optional[str] = None
    order: int = 0
    duration: Optional[str] = None

class CourseBase(BaseModel):
    title: str
    instructor_name: Optional[str] = None
    instructor: Optional[str] = None
    description: Optional[str] = None
    price: float = 0.0
    duration_weeks: Optional[int] = None
    max_students: Optional[int] = None
    difficulty_level: Optional[CourseDifficulty] = None
    course_content_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None # Preview video
    access_type: str = "paid"
    is_active: bool = True
    module_count: int = 0
    start_date: Optional[datetime] = None

class CourseCreate(CourseBase):
    modules: List[CourseModuleSchema] = [] # For legacy/bulk creation

class CourseUpdate(BaseModel):
    title: Optional[str] = None
    instructor_name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    duration_weeks: Optional[int] = None
    max_students: Optional[int] = None
    difficulty_level: Optional[CourseDifficulty] = None
    course_content_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None
    access_type: Optional[str] = None
    is_active: Optional[bool] = None
    start_date: Optional[datetime] = None
    modules: Optional[List[CourseModuleSchema]] = None

from beanie import PydanticObjectId

class CourseOut(CourseBase):
    id: PydanticObjectId = Field(alias="_id")
    modules: List[CourseModuleSchema] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
