from typing import List
from fastapi import HTTPException, status
from beanie import PydanticObjectId

from app.models.books import Book
from app.schemas.books import BookCreate, BookUpdate

class BookService:
    @staticmethod
    async def create_book(data: BookCreate) -> Book:
        if data.isbn:
            existing = await Book.find_one(Book.isbn == data.isbn)
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Book with this ISBN already exists"
                )
        
        book = Book(**data.model_dump())
        await book.create()
        return book

    @staticmethod
    async def get_all_books(include_inactive: bool = False) -> List[Book]:
        if include_inactive:
            return await Book.find_all().to_list()
        # Include books that are explicitly active or don't have the field yet (defaulting to True)
        return await Book.find({"is_active": {"$ne": False}}).to_list()

    @staticmethod
    async def get_book(book_id: PydanticObjectId) -> Book:
        book = await Book.get(book_id)
        if not book:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")
        return book

    @staticmethod
    async def update_book(book_id: PydanticObjectId, data: BookUpdate) -> Book:
        book = await BookService.get_book(book_id)
        
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            return book
            
        await book.set(update_data)
        return book

    @staticmethod
    async def delete_book(book_id: PydanticObjectId) -> None:
        book = await BookService.get_book(book_id)
        await book.delete()
