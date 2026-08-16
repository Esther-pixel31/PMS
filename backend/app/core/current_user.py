import uuid
from typing import Annotated
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer

from app.core.database import DbSession
from app.core.security import decode_access_token
from app.models.user import User
from app.models.user import UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")


def get_current_user(db: DbSession, token: str = Depends(oauth2_scheme)) -> User:
    credentials_error = HTTPException(status_code=401, detail="Could not validate credentials")

    payload = decode_access_token(token)
    if payload is None:
        raise credentials_error

    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_error

    user = db.query(User).filter(User.id == uuid.UUID(user_id)).first()
    if user is None:
        raise credentials_error

    return user

def require_role(*allowed_roles: UserRole):
    """Use as a dependency to restrict an endpoint to specific roles, e.g.
    Depends(require_role(UserRole.landlord))"""
    def checker(current_user: CurrentUser) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(status_code=403, detail="You don't have permission to do this")
        return current_user
    return checker 

CurrentUser = Annotated[User, Depends(get_current_user)]

def require_platform_admin(current_user: CurrentUser) -> User:
    if not current_user.is_platform_admin:
        raise HTTPException(status_code=403, detail="Platform admin access required")
    return current_user