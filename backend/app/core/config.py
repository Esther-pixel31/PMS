from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    secret_key: str
    access_token_expire_minutes: int = 60
    redis_url: str = "redis://redis:6379/0"

    # SMTP - optional, only needed for the invoice-email feature.
    # If left unset, email sending is simply unavailable (endpoint returns a clear error).
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    smtp_from_email: str | None = None
    smtp_use_tls: bool = True
    
    mpesa_consumer_key: str | None = None
    mpesa_consumer_secret: str | None = None
    mpesa_shortcode: str | None = None
    mpesa_passkey: str | None = None
    mpesa_callback_url: str | None = None
    mpesa_env: str = "sandbox"

    google_client_id: str | None = None    
    google_client_secret: str | None = None

    class Config:
        env_file = ".env"


settings = Settings()