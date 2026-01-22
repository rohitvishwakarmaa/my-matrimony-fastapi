from datetime import datetime
from typing import Optional, List
from enum import Enum
from beanie import Document, PydanticObjectId
from pydantic import Field, BaseModel

class CourseModule(BaseModel):
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    pdf_url: Optional[str] = None
    order: int = 0

class CourseCategory(str, Enum):
    philosophy = "philosophy"
    practice = "practice"
    scripture = "scripture"
    lifestyle = "lifestyle"

class CourseDifficulty(str, Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"

class Course(Document):
    title: str
    instructor_name: Optional[str] = None
    instructor: Optional[str] = None # Added for compatibility
    description: Optional[str] = None
    price: float = 0.0
    category: Optional[CourseCategory] = None
    duration_weeks: Optional[int] = None
    max_students: Optional[int] = None
    difficulty_level: Optional[CourseDifficulty] = None
    course_content_url: Optional[str] = None
    thumbnail_url: Optional[str] = None # Added
    video_url: Optional[str] = None # Added
    access_type: str = "paid" # paid, free
    is_active: bool = True # Added
    module_count: int = 0 # Added
    start_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "courses"

    async def save(self, *args, **kwargs):
        self.updated_at = datetime.utcnow()
        await super().save(*args, **kwargs)

from beanie import Link

class CourseVideo(Document):
    course_id: PydanticObjectId
    title: str
    description: Optional[str] = None
    video_url: str
    order: int = 0
    duration: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "course_videos"
