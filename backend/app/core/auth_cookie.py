from datetime import datetime, timezone
from fastapi import Response

from app.core.config import settings
from app.core.security import create_access_token, decode_access_token

AUTH_COOKIE_NAME = "access_token"


def issue_session(response: Response, user_id) -> int:
    """Puts a fresh access token in an HttpOnly cookie and returns its expiry (epoch seconds).

    The token never goes to JavaScript, so an injected script can't steal it. SameSite=Strict
    stops other sites from making requests that carry the cookie (CSRF).
    """
    token = create_access_token({"sub": str(user_id)})
    expires_at = int(decode_access_token(token)["exp"])
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=token,
        max_age=expires_at - int(datetime.now(timezone.utc).timestamp()),
        httponly=True,
        secure=settings.auth_cookie_secure,
        samesite="strict",
        path="/",
    )
    return expires_at


def clear_session(response: Response) -> None:
    response.delete_cookie(
        key=AUTH_COOKIE_NAME, path="/", httponly=True,
        secure=settings.auth_cookie_secure, samesite="strict",
    )
