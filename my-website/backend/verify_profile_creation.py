import asyncio
import traceback
from app.core.database import init_db
from app.services.users import UserService
from app.schemas.users import UserCreate
from app.models.users import UserStatus, User
from app.models.user_profile import UserProfile

async def verify_profile():
    print("Starting Profile Verification")
    try:
        await init_db()
        print("DB Connected")
    except Exception:
        traceback.print_exc()
        return

    test_email = "profile.test@example.com"
    
    # Cleanup
    try:
        u = await User.find_one(User.email == test_email)
        if u:
            # Delete profile if exists
            p = await UserProfile.find_one(UserProfile.user.id == u.id)
            if p: await p.delete()
            await u.delete()
            print(f"Cleaned up old test user")
    except Exception:
        pass

    # Create User with full_name
    payload = UserCreate(
        email=test_email,
        phone_number="9876543210",
        password="password123",
        full_name="Test Devotee",
        status=UserStatus.pending_approval,
        is_admin=False
    )

    print(f"Creating user with full_name='{payload.full_name}'")
    
    try:
        user = await UserService.create_user(payload)
        with open("verify_log_safe.txt", "w", encoding="utf-8") as f:
            f.write(f"User created: {user.id}\n")
            
            # Verify Profile
            profile = await UserProfile.find_one(UserProfile.user.id == user.id)
            if profile:
                f.write(f"UserProfile FOUND! ID: {profile.id}\n")
                f.write(f"Name: {profile.full_name}\n")
                if profile.full_name == "Test Devotee":
                    f.write("Full Name matches!\n")
                else:
                    f.write("Full Name mismatch!\n")
            else:
                f.write("UserProfile NOT FOUND!\n")
            
    except Exception as e:
        print(f"CRASHED:")
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(verify_profile())
