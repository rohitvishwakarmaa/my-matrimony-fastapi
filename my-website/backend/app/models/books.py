from datetime import datetime
from typing import Optional
from enum import Enum
from beanie import Document, Indexed
from pydantic import Field

class BookCategory(str, Enum):
    spiritual = "spiritual"
    philosophy = "philosophy"
    practice = "practice"
    other = "other"

class Book(Document):
    title: str
    author: str
    description: Optional[str] = None
    price: float = 0.0
    isbn: Optional[str] = None # Removed unique index requirement for simplicity in overhauling
    quantity_available: int = 0
    category: Optional[BookCategory] = None
    published_date: Optional[datetime] = None
    pdf_url: Optional[str] = None
    cover_image: Optional[str] = None
    cover_image_url: Optional[str] = None # Added for compatibility
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "books"

    async def save(self, *args, **kwargs):
        self.updated_at = datetime.utcnow()
        await super().save(*args, **kwargs)
