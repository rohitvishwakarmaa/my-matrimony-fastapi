import asyncio
import sys
import os
from datetime import datetime

# Add the backend directory to sys.path to allow imports
sys.path.append(os.getcwd())

from app.core.config import settings
from app.core.database import init_db
from app.models.users import User, UserStatus
from app.models.center import Center
from app.models.books import Book, BookCategory
from app.models.courses import Course, CourseDifficulty
from app.models.interest import Interest, InterestStatus
from app.models.shortlist import Shortlist
from app.models.purchase import Purchase, ItemType, PurchaseStatus
from app.models.payment_gateway import PaymentGateway, PaymentStatus
from app.models.admin_approval import AdminApproval
from app.models.devotee_stats import DevoteeStats
from app.models.user_profile import UserProfile, Gender
from app.core.security import get_password_hash

async def seed_data():
    print("🚀 Starting Database Verification & Seeding...")
    
    # 1. Initialize DB
    if "YOUR_ACTUAL_PASSWORD_HERE" in str(settings.MONGO_PASSWORD):
        print("❌ ERROR: You must update your .env file with the real MongoDB password first!")
        return

    try:
        await init_db()
    except Exception as e:
        print(f"❌ Connection Failed: {e}")
        return

    # 2. Create Users (Admin & Devotee)
    # Admin
    admin_email = "admin@vishnav.com"
    admin = await User.find_one(User.email == admin_email)
    if not admin:
        admin = User(
            email=admin_email,
            phone_number="+919999999999",
            password_hash=get_password_hash("admin123"),
            is_active=True,
            is_admin=True,
            status=UserStatus.active
        )
        await admin.insert()
        print("✅ User Created: Admin")
    else:
        print("ℹ️  User Exists: Admin")

    # Devotee
    user_email = "devotee@example.com"
    devotee = await User.find_one(User.email == user_email)
    if not devotee:
        devotee = User(
            email=user_email,
            phone_number="+918888888888",
            password_hash=get_password_hash("user123"),
            is_active=True,
            status=UserStatus.active
        )
        await devotee.insert()
        print("✅ User Created: Devotee")
    else:
        print("ℹ️  User Exists: Devotee")

    # 3. Core Content
    # Center
    center = await Center.find_one(Center.center_name == "Main Ashram")
    if not center:
        center = Center(
            center_name="Main Ashram",
            city="Vrindavan",
            state="UP",
            country="India",
            email="ashram@example.com"
        )
        await center.insert()
        print("✅ Collection Created: Centers")
    
    # Book
    book = await Book.find_one(Book.isbn == "978-3-16-148410-0")
    if not book:
        book = Book(
            title="Wisdom of the Sages",
            author="Sage Vyasa",
            price=19.99,
            isbn="978-3-16-148410-0",
            category=BookCategory.spiritual
        )
        await book.insert()
        print("✅ Collection Created: Books")

    # Course
    course = await Course.find_one(Course.title == "Intro to Meditation")
    if not course:
        course = Course(
            title="Intro to Meditation",
            price=49.99,
            difficulty_level=CourseDifficulty.beginner
        )
        await course.insert()
        print("✅ Collection Created: Courses")

    # 4. User Profile
    try:
        profile = await UserProfile.find_one(UserProfile.user.id == devotee.id)
        if not profile:
            # Re-fetch user to ensure we have the object for the Link
            devotee_ref = await User.get(devotee.id)
            profile = UserProfile(
                user=devotee_ref,
                full_name="Arjun Kumar", # model field is full_name, not first/last
                gender=Gender.male,
                center=center
            )
            await profile.insert()
            print("✅ Collection Created: User Profiles")
    except Exception as e:
        print(f"❌ Failed to seed User Profiles: {e}")

    # 5. Interactions
    # Interest
    try:
        if not await Interest.find_one(Interest.from_user.id == devotee.id):
            interest = Interest(
                from_user=devotee,
                to_user=admin, 
                message="Hello from Seeder",
                status=InterestStatus.sent
            )
            await interest.insert()
            print("✅ Collection Created: Interests")
    except Exception as e:
        print(f"❌ Failed to seed Interests: {e}")

    # Shortlist
    try:
        if not await Shortlist.find_one(Shortlist.user.id == devotee.id):
            shortlist = Shortlist(
                user=devotee,
                target_user=admin,
                notes="Interesting profile"
            )
            await shortlist.insert()
            print("✅ Collection Created: Shortlists")
    except Exception as e:
        print(f"❌ Failed to seed Shortlists: {e}")

    # Purchase
    try:
        if not await Purchase.find_one(Purchase.transaction_id == "TXN_TEST_001"):
            purchase = Purchase(
                user=devotee,
                item_type=ItemType.book,
                book=book,
                amount_paid=19.99,
                transaction_id="TXN_TEST_001",
                payment_status=PurchaseStatus.completed
            )
            await purchase.insert()
            print("✅ Collection Created: Purchases")
    except Exception as e:
        print(f"❌ Failed to seed Purchases: {e}")

    # 6. Admin Tools
    # Approval
    try:
        if not await AdminApproval.find_one(AdminApproval.user.id == devotee.id):
            approval = AdminApproval(user=devotee)
            await approval.insert()
            print("✅ Collection Created: Admin Approvals")
    except Exception as e:
        print(f"❌ Failed to seed Admin Approvals: {e}")

    # Stats
    try:
        if not await DevoteeStats.find_one(DevoteeStats.user.id == devotee.id):
            stats = DevoteeStats(user=devotee, total_books_purchased=1)
            await stats.insert()
            print("✅ Collection Created: Devotee Stats")
    except Exception as e:
        print(f"❌ Failed to seed Devotee Stats: {e}")

    # Payment Gateway
    try:
        if not await PaymentGateway.find_one(PaymentGateway.transaction_reference == "PAY_REF_001"):
            pg = PaymentGateway(
                transaction_reference="PAY_REF_001",
                amount=19.99,
                status=PaymentStatus.completed
            )
            await pg.insert()
            print("✅ Collection Created: Payment Gateway")
    except Exception as e:
        print(f"❌ Failed to seed Payment Gateway: {e}")

    print("\n🎉 Verification Complete! All collections processed.")

if __name__ == "__main__":
    asyncio.run(seed_data())
