import certifi
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

# Import all models here
from app.models.users import User
from app.models.user_profile import UserProfile
from app.models.purchase import Purchase
from app.models.interest import Interest
from app.models.shortlist import Shortlist
from app.models.admin_approval import AdminApproval
from app.models.devotee_stats import DevoteeStats
from app.models.center import Center
from app.models.books import Book
from app.models.courses import Course, CourseVideo
from app.models.payment_gateway import PaymentGateway
from app.models.token_blacklist import TokenBlacklist

class DatabaseManager:
    client: AsyncIOMotorClient = None

db_manager = DatabaseManager()

async def init_db():
    try:
        if "YOUR_PASSWORD" in settings.MONGODB_URL:
             raise ValueError("⚠️  Please replace 'YOUR_PASSWORD' in backend/.env with your actual MongoDB password.")

        # Configure MongoDB client
        client_options = {}
        if "localhost" not in settings.MONGODB_URL and "127.0.0.1" not in settings.MONGODB_URL:
            client_options["tlsCAFile"] = certifi.where()

        db_manager.client = AsyncIOMotorClient(settings.MONGODB_URL, **client_options)
        
        # Verify connection by pinging the admin database
        await db_manager.client.admin.command('ping')
        
        db = db_manager.client.get_default_database()
        if db.name is None:
             raise Exception("Database name not found in connection string")

        await init_beanie(
            database=db,
            document_models=[
                User,
                UserProfile,
                Purchase,
                Interest,
                Shortlist,
                AdminApproval,
                DevoteeStats,
                Center,
                Book,
                Course,
                CourseVideo,
                PaymentGateway,
                TokenBlacklist
            ]
        )
        print(f"✅ MongoDB Atlas connected to database: '{db.name}'")
    except Exception as e:
        print(f"❌ MongoDB Connection Failed: {e}")
        raise e

async def close_db():
    if db_manager.client:
        db_manager.client.close()
        print("🔌 MongoDB connection closed.")

