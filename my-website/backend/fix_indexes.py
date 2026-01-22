import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

async def fix_indexes():
    print(f"Connecting to MongoDB...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client.get_default_database()
    
    collection = db["users"]
    
    print("Dropping existing phone_number index if any...")
    try:
        # Search for the phone_number index name
        indexes = await collection.list_indexes().to_list(length=None)
        for idx in indexes:
            if "phone_number" in idx["key"]:
                print(f"Found index: {idx['name']}. Dropping...")
                await collection.drop_index(idx["name"])
    except Exception as e:
        print(f"No index found or error: {e}")

    print("Creating sparse unique index for phone_number...")
    await collection.create_index(
        [("phone_number", 1)],
        unique=True,
        sparse=True,
        name="phone_number_sparse_unique"
    )
    print("✅ Index fixed!")
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_indexes())
