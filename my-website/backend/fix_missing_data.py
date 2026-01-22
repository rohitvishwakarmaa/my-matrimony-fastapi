import asyncio
from app.core.database import init_db
from app.models.users import User, UserStatus
from app.models.admin_approval import AdminApproval
from app.models.user_profile import UserProfile
from app.services.admin_approval import AdminApprovalService

async def fix_missing_data():
    await init_db()
    print("Database connection established.")

    users = await User.find_all().to_list()
    print(f"Checking {len(users)} users...")

    stats = {
        "profiles_created": 0,
        "approvals_created": 0,
        "already_correct": 0
    }

    for user in users:
        corrected = False
        
        # 1. Ensure AdminApproval exists
        approval = await AdminApproval.find_one(AdminApproval.user_id == user.id)
        if not approval:
            print(f"Creating missing Approval for {user.email}")
            await AdminApprovalService.request_approval(user)
            stats["approvals_created"] += 1
            corrected = True
            
        # 2. Ensure UserProfile exists
        profile = await UserProfile.find_one(UserProfile.user.id == user.id)
        if not profile:
            print(f"Creating missing Profile for {user.email}")
            new_profile = UserProfile(
                user=user,
                full_name=user.email.split('@')[0].capitalize() # Placeholder name
            )
            await new_profile.create()
            stats["profiles_created"] += 1
            corrected = True
            
        if not corrected:
            stats["already_correct"] += 1

    print("\n--- Maintenance Summary ---")
    print(f"Profiles Created: {stats['profiles_created']}")
    print(f"Approvals Created: {stats['approvals_created']}")
    print(f"Already Correct: {stats['already_correct']}")
    print("--------------------------")

if __name__ == "__main__":
    asyncio.run(fix_missing_data())
