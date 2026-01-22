import asyncio
from app.core.database import init_db
from app.services.users import UserService
from app.schemas.users import UserCreate
from app.models.users import UserStatus

async def debug_register():
    await init_db()
    
    # Mock payload matching frontend
    payload = UserCreate(
        email="DEBUG.TEST@Review.com",
        phone_number=" 9999999999 ",
        password="password123",
        status=UserStatus.pending_approval,
        is_admin=False
    )
    
    print(f"Attempting to create user with: {payload}")
    try:
        user = await UserService.create_user(payload)
        print(f"✅ User created successfully: {user.email}")
    except Exception as e:
        print(f"❌ CRASHED:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug_register())
