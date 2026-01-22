from app.main import app 
import asyncio
import os
from dotenv import load_dotenv
from app.models.users import User
from app.core.database import init_db
import sys

# Force env load
load_dotenv()

async def check_and_promote_users():
    try:
        await init_db()
    except Exception as e:
        print(f"DB Init Failed: {e}")
        return

    users = await User.find_all().to_list()
    print(f"Total Users: {len(users)}")
    
    target_email_part = "rohit" 
    promoted = False

    for user in users:
        print(f"ID: {user.id} | Email: {user.email} | Status: {user.status} | Is Admin: {user.is_admin}")
        
        # Auto-promote if matches or if it's the only user
        if (target_email_part in user.email.lower()) and not user.is_admin:
            print(f"Promoting user {user.email} to Admin...")
            user.is_admin = True
            user.status = "active"
            await user.save()
            print("Successfully promoted!")
            promoted = True
        elif user.is_admin:
            print(f"User {user.email} is already Admin.")

    if not promoted:
        print("No users needed promotion or target not found.")

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding='utf-8')
    asyncio.run(check_and_promote_users())
