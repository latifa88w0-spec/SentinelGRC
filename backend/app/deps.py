from fastapi import Depends, HTTPException, Request, status
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db
from app.models import Membership, Role, User

AUTH_COOKIE_NAME = "sentinel_access_token"


def _token_from_request(request: Request) -> str | None:
    authorization = request.headers.get("Authorization", "")
    if authorization.lower().startswith("bearer "):
        return authorization.split(" ", 1)[1].strip()
    return request.cookies.get(AUTH_COOKIE_NAME)


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    settings = get_settings()
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    token = _token_from_request(request)
    if not token:
        raise credentials_error
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        subject = payload.get("sub")
        if subject is None:
            raise credentials_error
    except JWTError as exc:
        raise credentials_error from exc
    user = db.get(User, int(subject))
    if not user or not user.is_active:
        raise credentials_error
    return user


def membership_for(db: Session, user: User, organization_id: int) -> Membership | None:
    return (
        db.query(Membership)
        .filter(Membership.user_id == user.id, Membership.organization_id == organization_id)
        .first()
    )


def require_org_role(db: Session, user: User, organization_id: int, allowed: set[Role]) -> Membership:
    membership = membership_for(db, user, organization_id)
    if not membership or membership.role not in allowed:
        raise HTTPException(status_code=403, detail="Insufficient organization permissions")
    return membership


WRITE_ROLES = {Role.platform_admin, Role.org_admin, Role.security_analyst}
ADMIN_ROLES = {Role.platform_admin, Role.org_admin}
READ_ROLES = {Role.platform_admin, Role.org_admin, Role.security_analyst, Role.auditor, Role.viewer}
