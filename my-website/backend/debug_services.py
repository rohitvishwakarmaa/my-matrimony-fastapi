import asyncio
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.models.users import User
from app.models.user_profile import UserProfile
from app.models.interest import Interest
from app.models.shortlist import Shortlist
from app.models.center import Center
from app.models.books import Book
from app.models.courses import Course, CourseModule
from app.models.purchase import Purchase
from app.services.interest import InterestService
from app.services.shortlist import ShortlistService

async def debug():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(
        database=client.devotee_matrimony,
        document_models=[
            User, UserProfile, Interest, Shortlist, Center, Book, Course, CourseModule, Purchase
        ]
    )

    # Find the user rohit@gmail.com
    user = await User.find_one(User.email == "rohit@gmail.com")
    if not user:
        print("User not found")
        return

    print(f"Testing for user: {user.email} (ID: {user.id})")

    try:
        print("Fetching sent interests...")
        sent_interests = await InterestService.get_sent_interests(user)
        print(f"Found {len(sent_interests)} sent interests")
        for i in sent_interests:
            print(f"Interest ID: {i.id}, To: {i.to_user.id if hasattr(i.to_user, 'id') else i.to_user.ref.id}")
    except Exception as e:
        print(f"Error fetching interests: {e}")
        import traceback
        traceback.print_exc()

    try:
        print("\nFetching shortlist...")
        shortlist = await ShortlistService.get_my_shortlist(user)
        print(f"Found {len(shortlist)} shortlist items")
        for s in shortlist:
            print(f"Shortlist ID: {s.id}, Target: {s.target_user.id if hasattr(s.target_user, 'id') else s.target_user.ref.id}")
    except Exception as e:
        print(f"Error fetching shortlist: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug())
