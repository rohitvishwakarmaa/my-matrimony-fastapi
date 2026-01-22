from typing import List
from fastapi import HTTPException, status
from beanie import PydanticObjectId
from datetime import datetime

from app.models.purchase import Purchase, ItemType
from app.models.users import User
from app.models.books import Book
from app.models.courses import Course
from app.schemas.purchase import PurchaseCreate

class PurchaseService:
    @staticmethod
    async def create_purchase(user: User, data: PurchaseCreate) -> Purchase:
        # 1. Validate Item
        book_link = None
        course_link = None

        if data.item_type == ItemType.book:
            book = await Book.get(data.item_id)
            if not book:
                raise HTTPException(status_code=404, detail="Book not found")
            if book.quantity_available < data.quantity:
                raise HTTPException(status_code=400, detail=f"Only {book.quantity_available} copies available")
            
            # Reduce stock
            book.quantity_available -= data.quantity
            await book.save()
            book_link = book
            
        elif data.item_type == ItemType.course:
            course = await Course.get(data.item_id)
            if not course:
                raise HTTPException(status_code=404, detail="Course not found")
            course_link = course

        # 2. Check Transaction Uniqueness
        existing = await Purchase.find_one(Purchase.transaction_id == data.transaction_id)
        if existing:
             raise HTTPException(status_code=409, detail="Transaction ID already exists")

        from app.models.purchase import PurchaseStatus
        purchase = Purchase(
            user=user,
            item_type=data.item_type,
            book=book_link,
            course=course_link,
            amount_paid=data.amount_paid,
            transaction_id=data.transaction_id,
            purchase_date=datetime.utcnow(),
            payment_status=PurchaseStatus.paid, # Mock successful payment for now
            delivery_address=data.delivery_address,
            city=data.city,
            state=data.state,
            pincode=data.pincode,
            full_name=data.full_name,
            email=data.email,
            phone=data.phone,
            quantity=data.quantity,
            notes=data.notes
        )
        await purchase.insert()
        return purchase

    @staticmethod
    async def get_my_purchases(user: User) -> List[Purchase]:
        return await Purchase.find(Purchase.user.id == user.id).to_list()
