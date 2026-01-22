import asyncio
from app.core.database import init_db
from app.models.users import User, UserStatus
from app.services.admin_approval import AdminApprovalService

async def backfill_approvals():
    await init_db()
    print("Database initialized.")
    
    # Find all users with pending status
    pending_users = await User.find(User.status == UserStatus.pending_approval).to_list()
    print(f"Found {len(pending_users)} pending users.")
    
    count = 0
    for user in pending_users:
        # Service handles idempotency (checks if exists)
        await AdminApprovalService.request_approval(user)
        count += 1
        
    print(f"Backfilled approval requests for {count} users.")

if __name__ == "__main__":
    asyncio.run(backfill_approvals())
