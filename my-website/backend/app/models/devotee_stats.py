from datetime import datetime
from typing import Optional
from beanie import Document, Link
from pydantic import Field
from app.models.users import User

class DevoteeStats(Document):
    user: Link[User]
    total_books_purchased: int = 0
    total_book_spending: float = 0.0
    total_courses_purchased: int = 0
    total_course_spending: float = 0.0
    total_interests_sent: int = 0
    total_interests_received: int = 0
    total_shortlist_count: int = 0
    last_activity: Optional[datetime] = None
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "devotee_stats"
