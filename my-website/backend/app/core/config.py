from pydantic_settings import BaseSettings
from pydantic import validator, AnyHttpUrl
from typing import List, Optional
import urllib.parse

class Settings(BaseSettings):
    PROJECT_NAME: str = "Vishnav Backend"
    
    # MongoDB Config
    MONGO_USER: Optional[str] = None
    MONGO_PASSWORD: Optional[str] = None
    MONGO_HOST: Optional[str] = None
    MONGO_DB: Optional[str] = None
    MONGODB_URL: Optional[str] = None

    SECRET_KEY: str = "secret"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    API_V1_STR: str = "/api/v1"

    @validator("MONGODB_URL", pre=True)
    def assemble_db_connection(cls, v: Optional[str], values: dict) -> AnyHttpUrl:
        if v:
            return v
        
        # If no full URL provided, build it
        user = values.get("MONGO_USER")
        password = values.get("MONGO_PASSWORD")
        host = values.get("MONGO_HOST")
        db = values.get("MONGO_DB", "vishnav_db")

        if user and password and host:
            encoded_user = urllib.parse.quote_plus(user)
            encoded_password = urllib.parse.quote_plus(password)
            return f"mongodb+srv://{encoded_user}:{encoded_password}@{host}/{db}?appName=Cluster0"
        
        return v # Return None or whatever was passed if parts are missing

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
