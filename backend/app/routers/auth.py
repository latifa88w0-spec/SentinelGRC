from collections import defaultdict, deque
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.deps import AUTH_COOKIE_NAME, get_current_user
from app.models import Membership, Organization, Role, User
from app.schemas import CurrentUserOut, LoginRequest, MembershipOut, RegisterRequest, Token
from app.services.audit import log_event

router = APIRouter(prefix="/auth", tags=["Authentication"])
AUTH_ATTEMPTS: dict[str, deque[datetime]] = defaultdict(deque)
AUTH_WINDOW = timedelta(minutes=5)
AUTH_MAX_ATTEMPTS = 10


def enforce_rate_limit(request: Request, identifier: str) -> None:
    key = f"{request.client.host if request.client else 'unknown'}:{identifier.lower()}"
    now = datetime.utcnow()
    attempts = AUTH_ATTEMPTS[key]
    while attempts and now - attempts[0] > AUTH_WINDOW:
        attempts.popleft()
    if len(attempts) >= AUTH_MAX_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Too many authentication attempts. Try again later.")
    attempts.append(now)


def set_auth_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        max_age=settings.access_token_expire_minutes * 60,
        path="/",
    )


@router.post("/register", response_model=Token)
def register(payload: RegisterRequest, response: Response, request: Request, db: Session = Depends(get_db)):
    enforce_rate_limit(request, payload.email)
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(email=payload.email, full_name=payload.full_name, hashed_password=hash_password(payload.password))
    organization = Organization(name=payload.organization_name, country=payload.country, sector=payload.sector, description="Primary tenant")
    db.add_all([user, organization])
    db.flush()
    db.add(Membership(user_id=user.id, organization_id=organization.id, role=Role.org_admin))
    log_event(db, user, organization.id, "Registered organization", "organization", organization.id)
    db.commit()
    token = create_access_token(str(user.id))
    set_auth_cookie(response, token)
    return Token(access_token="session-cookie")


@router.post("/login", response_model=Token)
def login(payload: LoginRequest, response: Response, request: Request, db: Session = Depends(get_db)):
    enforce_rate_limit(request, payload.email)
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(str(user.id))
    set_auth_cookie(response, token)
    return Token(access_token="session-cookie")


@router.post("/logout")
def logout(response: Response):
    settings = get_settings()
    response.delete_cookie(AUTH_COOKIE_NAME, path="/", secure=settings.cookie_secure, samesite=settings.cookie_samesite)
    return {"status": "logged_out"}


@router.get("/me", response_model=CurrentUserOut)
def me(current_user: User = Depends(get_current_user)):
    memberships = [
        MembershipOut(organization_id=m.organization_id, organization_name=m.organization.name, role=m.role)
        for m in current_user.memberships
    ]
    return CurrentUserOut(id=current_user.id, email=current_user.email, full_name=current_user.full_name, is_active=current_user.is_active, memberships=memberships)
