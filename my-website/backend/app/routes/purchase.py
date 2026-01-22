from typing import List
from fastapi import APIRouter, Depends, status
from app.services.purchase import PurchaseService
from app.schemas.purchase import PurchaseCreate, PurchaseOut
from app.models.users import User
from app.dependencies.auth import get_current_active_user

router = APIRouter(prefix="/purchases", tags=["Purchases"])

@router.post("/", response_model=PurchaseOut, status_code=status.HTTP_201_CREATED)
async def create_purchase(
    data: PurchaseCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Record a purchase (Book or Course)"""
    purchase = await PurchaseService.create_purchase(current_user, data)
    
    # Safe ID extraction
    book_id = str(purchase.book.id) if purchase.book else None
    course_id = str(purchase.course.id) if purchase.course else None

    return PurchaseOut(
        _id=str(purchase.id),
        user_id=str(purchase.user.id),
        item_type=purchase.item_type,
        item_id=book_id or course_id, # Return the relevant ID
        amount_paid=purchase.amount_paid,
        transaction_id=purchase.transaction_id,
        payment_status=purchase.payment_status,
        purchase_date=purchase.purchase_date,
        created_at=purchase.created_at,
        book_id=book_id,
        course_id=course_id,
        full_name=purchase.full_name,
        email=purchase.email,
        phone=purchase.phone,
        delivery_address=purchase.delivery_address,
        city=purchase.city,
        state=purchase.state,
        pincode=purchase.pincode,
        quantity=purchase.quantity
    )

@router.get("/history", response_model=List[PurchaseOut])
async def get_purchase_history(current_user: User = Depends(get_current_active_user)):
    """Get my purchase history"""
    purchases = await PurchaseService.get_my_purchases(current_user)
    results = []
    for p in purchases:
        # Fetch linked docs if needed, but for simple ID return we rely on stored ref
        # Note: Beanie links are lazy. If we accessed p.book.id without fetch, it might fail if not careful.
        # But `link.id` usually works if it's stored.
        # However, for robustness in this tailored response, accessing .id of a link is safe if not None.
        
        book_id = str(p.book.id) if p.book else None
        course_id = str(p.course.id) if p.course else None
        
        results.append(PurchaseOut(
            _id=str(p.id),
            user_id=str(p.user.id),
            item_type=p.item_type,
            item_id=book_id or course_id,
            amount_paid=p.amount_paid,
            transaction_id=p.transaction_id,
            payment_status=p.payment_status,
            purchase_date=p.purchase_date,
            created_at=p.created_at,
            book_id=book_id,
            course_id=course_id,
            full_name=p.full_name,
            email=p.email,
            phone=p.phone,
            delivery_address=p.delivery_address,
            city=p.city,
            state=p.state,
            pincode=p.pincode,
            quantity=p.quantity
        ))
    return results
