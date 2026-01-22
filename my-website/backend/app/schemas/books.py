from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.books import BookCategory

class BookBase(BaseModel):
    title: str
    author: str
    description: Optional[str] = None
    price: float = 0.0
    isbn: Optional[str] = None
    quantity_available: int = 0
    category: Optional[BookCategory] = None
    published_date: Optional[datetime] = None
    pdf_url: Optional[str] = None
    cover_image: Optional[str] = None
    cover_image_url: Optional[str] = None
    is_active: bool = True

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    isbn: Optional[str] = None
    quantity_available: Optional[int] = None
    category: Optional[BookCategory] = None
    published_date: Optional[datetime] = None
    pdf_url: Optional[str] = None
    cover_image: Optional[str] = None
    cover_image_url: Optional[str] = None
    is_active: Optional[bool] = None

from beanie import PydanticObjectId

class BookOut(BookBase):
    id: PydanticObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
