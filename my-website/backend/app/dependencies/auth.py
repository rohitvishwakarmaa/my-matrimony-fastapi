from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from pydantic import ValidationError
from app.core.config import settings
from app.models.users import User
from app.models.token_blacklist import TokenBlacklist
from app.schemas.auth import TokenData
from typing import Optional

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/access-token")

async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
    print(f"DEBUG: Received token: {token[:10]}...") # Log partial token
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Check blacklist
    is_blacklisted = await TokenBlacklist.find_one(TokenBlacklist.token == token)
    if is_blacklisted:
        print("DEBUG: Token is blacklisted")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked"
        )

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            print("DEBUG: No email in token payload")
            raise credentials_exception
        token_data = TokenData(email=email)
    except (JWTError, ValidationError) as e:
        print(f"DEBUG: Token validation failed: {e}")
        raise credentials_exception
    
    user = await User.find_one(User.email == token_data.email)
    if user is None:
        print(f"DEBUG: User not found for email: {token_data.email}")
        raise credentials_exception
    
    print(f"DEBUG: Authenticated user: {user.email}")
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.status == "inactive":
        print(f"DEBUG: User {current_user.email} is inactive")
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

async def get_current_admin_user(current_user: User = Depends(get_current_active_user)) -> User:
    print(f"DEBUG: Checking admin privileges for {current_user.email}. Is Admin: {current_user.is_admin}")
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user doesn't have enough privileges"
        )
    return current_user

async def get_optional_user(token: Optional[str] = Depends(OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/access-token", auto_error=False))) -> Optional[User]:
    if not token:
        return None
    try:
        return await get_current_user(token)
    except HTTPException:
        return None
