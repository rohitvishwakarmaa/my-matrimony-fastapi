import asyncio
from app.core.database import init_db
from app.models.admin_approval import AdminApproval
from app.services.admin_approval import AdminApprovalService
from app.models.users import User, UserStatus

async def reset_approvals():
    await init_db()
    print("Resetting AdminApprovals collection...")
    await AdminApproval.delete_all()
    
    # Re-run backfill
    pending_users = await User.find(User.status == UserStatus.pending_approval).to_list()
    print(f"Found {len(pending_users)} pending users. Re-creating approvals...")
    
    for user in pending_users:
        await AdminApprovalService.request_approval(user)
        
    print("Done.")

if __name__ == "__main__":
    asyncio.run(reset_approvals())
