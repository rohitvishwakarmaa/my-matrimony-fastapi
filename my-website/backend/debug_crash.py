import asyncio
import traceback
from app.core.database import init_db
from app.services.users import UserService
from app.schemas.users import UserCreate
from app.models.users import UserStatus, User
from app.models.admin_approval import AdminApproval
from app.models.devotee_stats import DevoteeStats

async def debug_crash():
    print("Starting Debug Crash Script")
    try:
        await init_db()
        print("DB Connected")
    except Exception:
        print("DB Connection Failed")
        traceback.print_exc()
        return

    # Delete test user if exists to avoid 409
    try:
        test_email = "crash.test@example.com"
        u = await User.find_one(User.email == test_email)
        if u:
            await u.delete()
            print(f"Deleted existing test user {test_email}")
    except Exception:
        print("Failed to clean up user")
    
    payload = UserCreate(
        email=test_email,
        phone_number="1234567890",
        password="password123",
        status=UserStatus.pending_approval,
        is_admin=False
    )
    
    print(f"Attempting UserService.create_user with: {payload}")
    
    try:
        user = await UserService.create_user(payload)
        with open("crash_log_python.txt", "w", encoding="utf-8") as f:
            f.write(f"SUCCESS: User created with ID {user.id}")
        
    except Exception as e:
        print(f"CRASHED in UserService")
        with open("crash_log_python.txt", "w", encoding="utf-8") as f:
            f.write(f"CRASHED:\n")
            f.write(traceback.format_exc())

if __name__ == "__main__":
    asyncio.run(debug_crash())
