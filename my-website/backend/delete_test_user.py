import asyncio
from app.core.database import init_db
from app.models.users import User

async def delete_test_user():
    await init_db()
    
    # Target common test emails
    emails = ["test.devotee@example.com", "admin@vishnav.com"] 
    # Be careful not to delete admin if not intended, but for 409 on register, it's likely the test devotee.
    # Let's target the one from the screenshot.
    target_email = "test.devotee@example.com"
    
    user = await User.find_one(User.email == target_email)
    if user:
        await user.delete()
        print(f"✅ Deleted user: {target_email}")
    else:
        print(f"❌ User not found: {target_email}")

if __name__ == "__main__":
    asyncio.run(delete_test_user())
