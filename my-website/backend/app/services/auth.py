from datetime import timedelta
from typing import Tuple
from fastapi import HTTPException, status
from jose import jwt
from app.models.users import User
from app.models.token_blacklist import TokenBlacklist
from app.core.security import verify_password, create_access_token, get_password_hash
from app.schemas.auth import Login, Token
from app.services.users import UserService
from app.schemas.users import UserCreate
from app.core.config import settings

class AuthService:
    @staticmethod
    async def authenticate_user(login_data: Login) -> User:
        # Normalize input (Deep Logic Fix)
        username = login_data.username.strip().lower() # Assuming username is email. If phone, strip but maybe verify format.
        # Actually, login_data.username can be email OR phone.
        # If it looks like an email (@), lower it. If phone, strip it.
        
        is_email = "@" in username
        normalized_username = username if is_email else login_data.username.strip()

        # Try finding by email
        user = await User.find_one(User.email == normalized_username)
        if not user:
            # Try finding by phone
            user = await User.find_one(User.phone_number == normalized_username)
            
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
            
        if not verify_password(login_data.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if user.status == "inactive":
             raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive"
            )
            
        if user.status == "pending_approval":
             raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your application is still in process. Please wait for admin approval."
            )
            
        return user

    @staticmethod
    async def create_tokens(user: User) -> Token:
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        # Refresh token usually has longer expiry
        refresh_token_expires = timedelta(days=7)
        refresh_token = create_access_token(
            data={"sub": user.email, "type": "refresh"}, expires_delta=refresh_token_expires
        )
        
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer"
        )

    @staticmethod
    async def register_user(user_in: UserCreate) -> Tuple[User, Token]:
        user = await UserService.create_user(user_in)
        # Auto-request approval
        from app.services.admin_approval import AdminApprovalService
        await AdminApprovalService.request_approval(user)
        
        tokens = await AuthService.create_tokens(user)
        return user, tokens

    @staticmethod
    async def change_password(user: User, old_password: str, new_password: str):
        if not verify_password(old_password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Incorrect old password"
            )
        user.password_hash = get_password_hash(new_password)
        await user.save()
        return {"message": "Password updated successfully"}

    @staticmethod
    async def request_password_reset(email: str):
        user = await User.find_one(User.email == email)
        if not user:
            # Return 200 even if user not found to prevent enumeration
            return {"message": "If the email exists, a reset link has been sent"}
        
        # Generate a reset token (using existing JWT util for simplicity, but with short expiry)
        reset_token = create_access_token(
            data={"sub": user.email, "type": "reset"},
            expires_delta=timedelta(minutes=15)
        )
        # TODO: Send email with reset_token
        # print(f"DEBUG: Reset token for {email}: {reset_token}")
        return {"message": "If the email exists, a reset link has been sent", "debug_token": reset_token}

    @staticmethod
    async def reset_password(token: str, new_password: str):
         # Verify token
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            email: str = payload.get("sub")
            type: str = payload.get("type")
            if email is None or type != "reset":
                raise HTTPException(status_code=400, detail="Invalid token")
        except:
             raise HTTPException(status_code=400, detail="Invalid or expired token")
        
        user = await User.find_one(User.email == email)
        if not user:
             raise HTTPException(status_code=404, detail="User not found")
        
        user.password_hash = get_password_hash(new_password)
        await user.save()
        return {"message": "Password has been reset successfully"}

    @staticmethod
    async def logout(token: str):
        await TokenBlacklist(token=token).create()
        return {"message": "Logged out successfully"}

    @staticmethod
    async def refresh_token(old_refresh_token: str) -> Token:
         # Verify token structure first
        try:
            payload = jwt.decode(old_refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            email: str = payload.get("sub")
            type: str = payload.get("type")
            if email is None or type != "refresh":
                 raise HTTPException(status_code=400, detail="Invalid refresh token")
        except:
             raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

        # Check blacklist
        if await TokenBlacklist.find_one(TokenBlacklist.token == old_refresh_token):
             raise HTTPException(status_code=401, detail="Token revoked")

        # Blacklist the old refresh token (Reuse Prevention)
        await TokenBlacklist(token=old_refresh_token).create()

        # Get user
        user = await User.find_one(User.email == email)
        if not user:
             raise HTTPException(status_code=404, detail="User not found")
        
        # Issue new tokens
        return await AuthService.create_tokens(user)
