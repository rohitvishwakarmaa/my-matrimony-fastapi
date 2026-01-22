from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import init_db, close_db
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database
    await init_db()
    yield
    # Close connection
    await close_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.routes.users import router as user_router
from app.routes.auth import router as auth_router
from app.routes.user_profile import router as profile_router
from app.routes.center import router as center_router
from app.routes.books import router as book_router
from app.routes.courses import router as course_router
from app.routes.interest import router as interest_router
from app.routes.shortlist import router as shortlist_router
from app.routes.purchase import router as purchase_router
from app.routes.admin_approval import router as approval_router
from app.routes.devotee_stats import router as stats_router
from app.routes.payment_gateway import router as payment_router

from fastapi.staticfiles import StaticFiles
from app.routes.upload import router as upload_router

app.include_router(user_router, prefix=settings.API_V1_STR)
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(profile_router, prefix=settings.API_V1_STR)
app.include_router(center_router, prefix=settings.API_V1_STR)
app.include_router(book_router, prefix=settings.API_V1_STR)
app.include_router(course_router, prefix=settings.API_V1_STR)
app.include_router(interest_router, prefix=settings.API_V1_STR)
app.include_router(shortlist_router, prefix=settings.API_V1_STR)
app.include_router(purchase_router, prefix=settings.API_V1_STR)
app.include_router(approval_router, prefix=settings.API_V1_STR)
app.include_router(stats_router, prefix=settings.API_V1_STR)
app.include_router(payment_router, prefix=settings.API_V1_STR)
app.include_router(upload_router, prefix=settings.API_V1_STR)

# Mount uploads directory to serve static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
async def root():
    return {
        "status": "ok",
        "service": "Vishnav Backend",
        "version": "1.0.0"
    }
