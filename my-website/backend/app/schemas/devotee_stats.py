from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field

class DevoteeStatsOut(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    total_books_purchased: int
    total_book_spending: float
    total_courses_purchased: int
    total_course_spending: float
    total_interests_sent: int
    total_interests_received: int
    total_shortlist_count: int
    last_activity: Optional[datetime] = None
    updated_at: datetime

    class Config:
        populate_by_name = True
