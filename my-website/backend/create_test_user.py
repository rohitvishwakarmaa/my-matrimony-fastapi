import asyncio
from app.core.database import init_db
from app.models.users import User
from app.services.auth import AuthService
from app.schemas.users import UserCreate

async def create_test_user():
    await init_db()
    
    email = "test.devotee@example.com"
    
    # Clean up if exists
    existing = await User.find_one(User.email == email)
    if existing:
        print(f"User {email} already exists. Skipping.")
        return

    user_in = UserCreate(
        email=email,
        password="password123",
        phone_number="9876543210"
    )
    
    # We must ensure we're matching the UserCreate schema structure exactly
    # UserCreate(email, phone_number, password, status=None, is_admin=False)
    
    print(f"Creating user {email}...")
    try:
        user, token = await AuthService.register_user(user_in)
        print(f"Successfully created user: {user.id}")
        print("Check Admin Panel -> Pending Approvals now.")
    except Exception as e:
        print(f"Failed to create user: {e}")

if __name__ == "__main__":
    asyncio.run(create_test_user())
