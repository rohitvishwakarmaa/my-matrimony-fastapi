from datetime import datetime
from typing import Optional
from enum import Enum
from beanie import Document, Indexed
from pydantic import Field

class PaymentMethod(str, Enum):
    credit_card = "credit_card"
    debit_card = "debit_card"
    upi = "upi"
    wallet = "wallet"

class PaymentStatus(str, Enum):
    initiated = "initiated"
    completed = "completed"
    failed = "failed"

class PaymentGateway(Document):
    gateway_name: Optional[str] = None
    transaction_reference: Indexed(str, unique=True)
    amount: float
    payment_method: Optional[PaymentMethod] = None
    status: PaymentStatus = PaymentStatus.initiated
    payment_date: Optional[datetime] = None
    response_code: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "payments"
