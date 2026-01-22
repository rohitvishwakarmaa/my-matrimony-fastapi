from typing import List, Optional
from fastapi import APIRouter, Depends, status, HTTPException
from beanie import PydanticObjectId
from app.services.books import BookService
from app.schemas.books import BookCreate, BookUpdate, BookOut
from app.models.users import User
from app.dependencies.auth import get_current_admin_user, get_optional_user

router = APIRouter(prefix="/books", tags=["Books"])

@router.get("/", response_model=List[BookOut])
async def get_books(current_user: Optional[User] = Depends(get_optional_user)):
    """List all books"""
    include_inactive = current_user.is_admin if current_user else False
    return await BookService.get_all_books(include_inactive=include_inactive)

@router.get("/{book_id}", response_model=BookOut)
async def get_book(book_id: PydanticObjectId):
    """Get specific book details"""
    return await BookService.get_book(book_id)

@router.post("/", response_model=BookOut, status_code=status.HTTP_201_CREATED)
async def create_book(
    data: BookCreate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Create a new book"""
    return await BookService.create_book(data)

@router.patch("/{book_id}", response_model=BookOut)
async def update_book(
    book_id: PydanticObjectId,
    data: BookUpdate,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Update a book"""
    return await BookService.update_book(book_id, data)

@router.delete("/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_book(
    book_id: PydanticObjectId,
    current_user: User = Depends(get_current_admin_user)
):
    """Admin only: Delete a book"""
    await BookService.delete_book(book_id)
