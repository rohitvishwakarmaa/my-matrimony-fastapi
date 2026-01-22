from datetime import datetime
from typing import Optional, Union
from enum import Enum
from beanie import Document, Link, Indexed
from pydantic import Field
from app.models.users import User
from app.models.books import Book
from app.models.courses import Course
from app.models.payment_gateway import PaymentGateway

class ItemType(str, Enum):
    book = "book"
    course = "course"

class PurchaseStatus(str, Enum):
    placed = "placed"
    paid = "paid"
    shipped = "shipped"
    delivered = "delivered"
    failed = "failed"
    refunded = "refunded"

class Purchase(Document):
    user: Link[User]
    item_type: ItemType
    # In Beanie, generic links are harder to type strictly without Generic, 
    # but we can store ID and manual fetch or use optional links. 
    # For simplicity and given strict requirements, let's keep references flexible or specific.
    # Schema says `item_id`, so we will store the ID + maybe a link if feasible.
    # For now, separate links or a generic approach. Schema implies a single FK column in SQL, 
    # here we can explicitly link to Book OR Course.
    
    # We will use simple ID storage for item if we want to follow schema strictly, 
    # or optional links. Let's use optional links for cleaner ORM usage.
    book: Optional[Link[Book]] = None
    course: Optional[Link[Course]] = None
    
    amount_paid: float
    payment_status: PurchaseStatus = PurchaseStatus.placed
    payment: Optional[Link[PaymentGateway]] = None
    purchase_date: Optional[datetime] = None
    delivery_date: Optional[datetime] = None
    delivery_address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    quantity: int = 1
    
    tracking_id: Optional[str] = None
    transaction_id: Indexed(str, unique=True)
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "purchases"
