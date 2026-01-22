import asyncio
import sys
from app.core.database import init_db
from app.models.users import User
from passlib.context import CryptContext

# Fix encoding for Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8')

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def reset_admin():
    try:
        await init_db()
    except Exception as e:
        print(f"Database Init Error: {e}")
        return

    email = "rohit@gmail.com"
    user = await User.find_one(User.email == email)
    if user:
        user.password_hash = pwd_context.hash("admin123")
        user.is_admin = True
        user.status = "active"
        await user.save()
        print(f"User {email} reset with password 'admin123' and Admin privileges.")
    else:
        # Create user if not found
        from app.schemas.users import UserCreate
        from app.services.auth import AuthService
        
        user_in = UserCreate(
            email=email,
            phone_number="0000000000",
            password="admin123"
        )
        user, _ = await AuthService.register_user(user_in)
        user.is_admin = True
        user.status = "active"
        await user.save()
        print(f"User {email} created with password 'admin123' and Admin privileges.")

if __name__ == "__main__":
    asyncio.run(reset_admin())
