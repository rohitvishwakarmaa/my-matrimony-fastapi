import asyncio
from app.core.database import init_db
from app.models.admin_approval import AdminApproval, ApprovalStatus
from app.models.users import User

async def verify_data():
    await init_db()
    print("--- Verifying AdminApproval Data ---")
    
    approvals = await AdminApproval.find(
        AdminApproval.approval_status == ApprovalStatus.pending,
        fetch_links=True
    ).to_list()
    
    print(f"Found {len(approvals)} pending approvals.")
    
    for app in approvals:
        print(f"\nID: {app.id}")
        print(f"User Field Type: {type(app.user)}")
        print(f"User Value: {app.user}")
        
        if isinstance(app.user, User):
            print(f"  -> Email: {app.user.email}")
            print(f"  -> Phone: {app.user.phone_number}")
        else:
            print("  -> User is NOT resolved to a Document object.")

if __name__ == "__main__":
    asyncio.run(verify_data())
