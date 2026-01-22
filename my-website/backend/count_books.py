import asyncio
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.models.books import Book

async def check_books():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(
        database=client.devotee_matrimony,
        document_models=[Book]
    )
    
    all_books = await Book.find_all().to_list()
    print(f"Total books in DB: {len(all_books)}")
    for b in all_books:
        print(f"ID: {b.id}, Title: {b.title}, Is Active: {getattr(b, 'is_active', 'MISSING')}")

if __name__ == "__main__":
    asyncio.run(check_books())
