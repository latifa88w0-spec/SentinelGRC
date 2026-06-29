from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "SentinelGRC"
    environment: str = "development"
    database_url: str = "sqlite:///./sentinel_grc.db"
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 720
    openai_api_key: str | None = None
    upload_dir: str = "uploads"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    cookie_secure: bool = False
    cookie_samesite: str = "lax"
    trusted_hosts: str = "localhost,127.0.0.1,testserver"

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if settings.environment.lower() == "production":
        if settings.jwt_secret == "change-me-in-production" or len(settings.jwt_secret) < 32:
            raise RuntimeError("JWT_SECRET must be changed to a strong value in production")
        if settings.database_url.startswith("sqlite"):
            raise RuntimeError("SQLite is not allowed in production. Use PostgreSQL.")
        if not settings.cookie_secure:
            raise RuntimeError("COOKIE_SECURE must be true in production")
        if settings.cookie_samesite.lower() not in {"none", "lax", "strict"}:
            raise RuntimeError("COOKIE_SAMESITE must be none, lax, or strict")
        if settings.cookie_samesite.lower() == "none" and not settings.cookie_secure:
            raise RuntimeError("COOKIE_SAMESITE=none requires COOKIE_SECURE=true")
    return settings
