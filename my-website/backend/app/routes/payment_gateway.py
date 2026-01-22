from typing import List
from fastapi import APIRouter, Depends, status
from app.services.payment_gateway import PaymentGatewayService
from app.schemas.payment_gateway import PaymentCreate, PaymentOut, PaymentUpdate
from app.models.users import User
from app.dependencies.auth import get_current_admin_user

router = APIRouter(prefix="/payments", tags=["Payment Gateway"])

@router.post("/", response_model=PaymentOut, status_code=status.HTTP_201_CREATED)
async def record_payment(
    data: PaymentCreate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin: Record a (manual) payment transaction"""
    return await PaymentGatewayService.create_payment_record(data)

@router.get("/", response_model=List[PaymentOut])
async def list_payments(current_user: User = Depends(get_current_admin_user)):
    """Admin: List all payment records"""
    return await PaymentGatewayService.get_all_payments()

@router.get("/{payment_id}", response_model=PaymentOut)
async def get_payment(
    payment_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin: Get payment details"""
    return await PaymentGatewayService.get_payment(payment_id)

@router.patch("/{payment_id}", response_model=PaymentOut)
async def update_payment_status(
    payment_id: str,
    data: PaymentUpdate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin: Update payment status (e.g., mark as failed/completed)"""
    return await PaymentGatewayService.update_payment_status(payment_id, data)
