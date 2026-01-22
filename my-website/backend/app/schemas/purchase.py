from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from beanie import PydanticObjectId
from app.models.purchase import ItemType, PurchaseStatus

class PurchaseBase(BaseModel):
    item_type: ItemType
    item_id: PydanticObjectId # Can be Book ID or Course ID
    amount_paid: float
    transaction_id: str
    notes: Optional[str] = None

class PurchaseCreate(PurchaseBase):
    full_name: str
    email: str
    phone: str
    delivery_address: str
    city: str
    state: str
    pincode: str
    quantity: int = 1

class PurchaseUpdate(BaseModel):
    payment_status: Optional[PurchaseStatus] = None
    delivery_date: Optional[datetime] = None
    notes: Optional[str] = None

class PurchaseOut(PurchaseBase):
    id: str = Field(alias="_id")
    user_id: str
    payment_status: PurchaseStatus
    purchase_date: Optional[datetime] = None
    delivery_date: Optional[datetime] = None
    created_at: datetime
    
    # Customer and Delivery Details
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    delivery_address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    quantity: int = 1
    
    # We return the simplified item_id in response for now
    # Full expansion would require generic Pydantic logic which we can skip for MVP
    book_id: Optional[str] = None
    course_id: Optional[str] = None

    class Config:
        populate_by_name = True
