from datetime import datetime
from beanie import Document
from pydantic import Field

class TokenBlacklist(Document):
    token: str
    blacklisted_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "token_blacklist"
