import asyncio
import os
import sys

# Add the backend directory to sys.path to allow imports
sys.path.append(os.getcwd())

from app.core.database import init_db
from app.models.user_profile import UserProfile
from app.models.users import User
from app.services.user_profile import UserProfileService

async def test_search():
    await init_db()
    
    # Get a user to act as requester
    admin = await User.find_one(User.is_admin == True)
    if not admin:
        print("No admin user found!")
        return
        
    print(f"Testing search as user: {admin.email} (Status: {admin.status})")
    
    # Current call params from frontend defaults
    profiles = await UserProfileService.search_profiles(
        current_user=admin,
        gender=None,
        min_age=18,
        max_age=70
    )
    
    print(f"Search results (18-70): {len(profiles)}")
    for p in profiles:
        print(f" - {p.full_name} (Age: {p.date_of_birth})")

    # Call params without age
    profiles_no_age = await UserProfileService.search_profiles(
        current_user=admin,
        gender=None,
        min_age=None,
        max_age=None
    )
    print(f"Search results (No Age Filter): {len(profiles_no_age)}")
    for p in profiles_no_age:
        print(f" - {p.full_name}")

if __name__ == "__main__":
    asyncio.run(test_search())
