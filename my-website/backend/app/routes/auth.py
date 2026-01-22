from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from app.schemas.auth import Login, Token
from app.schemas.users import UserCreate, UserOut
from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
async def register(user_in: UserCreate):
    user, tokens = await AuthService.register_user(user_in)
    return tokens

from fastapi.security import OAuth2PasswordRequestForm

@router.post("/login", response_model=Token)
async def login(login_data: Login):
    user = await AuthService.authenticate_user(login_data)
    return await AuthService.create_tokens(user)

@router.post("/access-token", response_model=Token)
async def login_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    # Compatible with Swagger UI (OAuth2)
    login_data = Login(username=form_data.username, password=form_data.password)
    user = await AuthService.authenticate_user(login_data)
    return await AuthService.create_tokens(user)

from app.dependencies.auth import oauth2_scheme

class RefreshRequest(BaseModel):
    refresh_token: str

@router.post("/refresh", response_model=Token)
async def refresh_token(payload: RefreshRequest):
    return await AuthService.refresh_token(payload.refresh_token)

@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(token: str = Depends(oauth2_scheme)):
    await AuthService.logout(token)
    return


from app.schemas.password import PasswordChange, PasswordResetRequest, PasswordResetConfirm
from app.dependencies.auth import get_current_active_user

@router.post("/change-password")
async def change_password(
    payload: PasswordChange,
    current_user = Depends(get_current_active_user)
):
    return await AuthService.change_password(current_user, payload.old_password, payload.new_password)

@router.post("/forgot-password")
async def forgot_password(payload: PasswordResetRequest):
    return await AuthService.request_password_reset(payload.email)

@router.post("/reset-password")
async def reset_password(payload: PasswordResetConfirm):
    return await AuthService.reset_password(payload.token, payload.new_password)
