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
    smtp_from_name: str = "Nyumbani Homes"
    smtp_use_tls: bool = True

    mpesa_consumer_key: str | None = None
    mpesa_consumer_secret: str | None = None
    mpesa_shortcode: str | None = None
    mpesa_passkey: str | None = None
    mpesa_callback_url: str | None = None
    mpesa_env: str = "sandbox"

    # Off while the platform is free (M-Pesa subscriptions not live yet). Set TRIAL_INVOICE_LIMIT_ENABLED=true
    # to block trial organisations after TRIAL_INVOICE_LIMIT invoices again.
    trial_invoice_limit_enabled: bool = False
    trial_invoice_limit: int = 5

    google_client_id: str | None = None
    google_client_secret: str | None = None

    africastalking_username: str | None = None
    africastalking_api_key: str | None = None

    twilio_account_sid: str | None = None
    twilio_auth_token: str | None = None
    twilio_whatsapp_number: str | None = None
    twilio_sms_number: str | None = None

    public_base_url: str | None = None

    # Comma-separated list of frontend origins allowed to call the API.
    cors_origins: str = "http://localhost:3000"

    # Login cookie is only sent over HTTPS. Browsers treat http://localhost as secure, so this
    # can stay on in development; set AUTH_COOKIE_SECURE=false only for plain-HTTP non-localhost hosts.
    auth_cookie_secure: bool = True

    # Interactive API docs (/docs, /redoc, /openapi.json) reveal every endpoint. Keep them off in
    # production; set API_DOCS_ENABLED=true in a local .env to use them during development.
    api_docs_enabled: bool = False

    class Config:
        env_file = ".env"


settings = Settings()
