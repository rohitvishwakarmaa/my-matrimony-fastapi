from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field
from app.models.payment_gateway import PaymentMethod, PaymentStatus

class PaymentCreate(BaseModel):
    transaction_reference: str
    amount: float
    payment_method: Optional[PaymentMethod] = None
    gateway_name: Optional[str] = "Manual"
    response_code: Optional[str] = None

class PaymentUpdate(BaseModel):
    status: PaymentStatus
    response_code: Optional[str] = None

class PaymentOut(BaseModel):
    id: str = Field(alias="_id")
    gateway_name: Optional[str] = None
    transaction_reference: str
    amount: float
    payment_method: Optional[PaymentMethod] = None
    status: PaymentStatus
    payment_date: Optional[datetime] = None
    response_code: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True
