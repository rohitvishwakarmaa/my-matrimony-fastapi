import asyncio
import sys
import os

# Add backend to path
sys.path.append(os.getcwd())

from app.core.database import init_db
from app.services.users import UserService
from app.schemas.users import UserCreate
from app.models.users import User
from app.models.devotee_stats import DevoteeStats
from app.models.admin_approval import AdminApproval

async def verify_service():
    print("🧪 Starting Service Verification...")
    await init_db()
    
    # Test Data
    email = "test_service_user@example.com"
    phone = "+917777777777"
    password = "password123"
    
    # Cleanup previous run
    existing = await User.find_one(User.email == email)
    if existing:
        print("   Cleaning up previous test user...")
        # Clean dependent data manually since we don't have cascade delete yet
        await DevoteeStats.find(DevoteeStats.user.id == existing.id).delete()
        await AdminApproval.find(AdminApproval.user.id == existing.id).delete()
        await existing.delete()

    print("   Creating new user via UserService...")
    user_in = UserCreate(email=email, phone_number=phone, password=password)
    
    try:
        user = await UserService.create_user(user_in)
        print(f"✅ User created: {user.email}")
    except Exception as e:
        print(f"❌ Service failed: {e}")
        return

    # Verify Dependencies
    print("   Verifying dependencies...")
    
    stats = await DevoteeStats.find_one(DevoteeStats.user.id == user.id)
    if stats:
        print("✅ DevoteeStats auto-created")
    else:
        print("❌ DevoteeStats MISSING")
        
    approval = await AdminApproval.find_one(AdminApproval.user.id == user.id)
    if approval:
        print("✅ AdminApproval auto-created")
    else:
        print("❌ AdminApproval MISSING")

    # Verify Duplicate Handling
    print("   Verifying Duplicate Error Handling...")
    try:
        await UserService.create_user(user_in)
        print("❌ Failed to catch duplicate user!")
    except Exception as e:
        # We expect a 409 HTTPException
        if hasattr(e, "status_code") and e.status_code == 409:
             print("✅ Duplicate correctly caught with 409")
        else:
             print(f"❌ Unexpected error for duplicate: {e}")

    # Cleanup
    await user.delete()
    await stats.delete()
    await approval.delete()
    print("✨ Verification Complete")

if __name__ == "__main__":
    asyncio.run(verify_service())
