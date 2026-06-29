import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.db.session import get_db
from app.deps import ADMIN_ROLES, get_current_user, require_org_role
from app.models import ApiKey, User
from app.schemas import ChangePasswordRequest

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.patch("/profile")
def update_profile(full_name: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    current_user.full_name = full_name
    db.commit()
    return {"full_name": current_user.full_name}


@router.patch("/password")
def change_password(payload: ChangePasswordRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is not correct")
    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"status": "password_changed"}


@router.post("/api-keys")
def create_api_key(organization_id: int, name: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, ADMIN_ROLES)
    raw_key = f"sk_{secrets.token_urlsafe(32)}"
    api_key = ApiKey(organization_id=organization_id, name=name, key_prefix=raw_key[:10], hashed_key=hash_password(raw_key))
    db.add(api_key)
    db.commit()
    return {"name": name, "key": raw_key, "prefix": api_key.key_prefix}
