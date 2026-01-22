from datetime import datetime
from typing import List
from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.models.payment_gateway import PaymentGateway, PaymentStatus
from app.schemas.payment_gateway import PaymentCreate, PaymentUpdate

class PaymentGatewayService:
    @staticmethod
    async def create_payment_record(data: PaymentCreate) -> PaymentGateway:
        existing = await PaymentGateway.find_one(
            PaymentGateway.transaction_reference == data.transaction_reference
        )
        if existing:
            raise HTTPException(status_code=409, detail="Transaction reference already exists")

        payment = PaymentGateway(
            **data.model_dump(),
            status=PaymentStatus.initiated,
            payment_date=datetime.utcnow() 
        )
        await payment.insert()
        return payment

    @staticmethod
    async def get_payment(payment_id: str) -> PaymentGateway:
        payment = await PaymentGateway.get(PydanticObjectId(payment_id))
        if not payment:
            raise HTTPException(status_code=404, detail="Payment record not found")
        return payment

    @staticmethod
    async def get_all_payments() -> List[PaymentGateway]:
        return await PaymentGateway.find_all().to_list()

    @staticmethod
    async def update_payment_status(payment_id: str, data: PaymentUpdate) -> PaymentGateway:
        payment = await PaymentGatewayService.get_payment(payment_id)
        payment.status = data.status
        if data.response_code:
            payment.response_code = data.response_code
        
        await payment.save()
        return payment
