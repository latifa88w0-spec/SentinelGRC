from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, get_current_user, require_org_role
from app.models import Notification, User

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("")
def list_notifications(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    return db.query(Notification).filter(Notification.organization_id == organization_id).order_by(Notification.created_at.desc()).limit(30).all()
