from app.main import app 
import asyncio
import os
from dotenv import load_dotenv
from app.models.users import User
from app.core.database import init_db
import sys

# Force env load
load_dotenv()

async def promote_rohit():
    try:
        await init_db()
    except Exception as e:
        print(f"DB Init Failed: {e}")
        return

    email = "rohit@gmail.com"
    user = await User.find_one(User.email == email)
    
    if user:
        print(f"Found user {user.email}. Current Admin Status: {user.is_admin}")
        user.is_admin = True
        user.status = "active"
        await user.save()
        print(f"Updated {user.email} to Admin: {user.is_admin}")
    else:
        print(f"User {email} not found!")

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding='utf-8')
    asyncio.run(promote_rohit())
