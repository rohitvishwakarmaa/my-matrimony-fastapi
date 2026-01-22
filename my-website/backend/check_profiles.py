import asyncio
import os
import sys

# Add the backend directory to sys.path to allow imports
sys.path.append(os.getcwd())

from app.core.database import init_db
from app.models.user_profile import UserProfile
from app.models.users import User

async def check():
    await init_db()
    profiles = await UserProfile.find_all().to_list()
    print(f"Total profiles: {len(profiles)}")
    for p in profiles:
        print(f"Profile: {p.full_name}, DOB: {p.date_of_birth}, Gender: {p.gender}")
        # Check linked user status
        user = await User.get(p.user.ref.id)
        if user:
            print(f"  User Status: {user.status}")
        else:
            print("  User not found!")

if __name__ == "__main__":
    asyncio.run(check())
