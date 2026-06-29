from sqlalchemy.orm import Session

from app.models import AuditLog, Notification, User


def log_event(db: Session, user: User | None, organization_id: int | None, action: str, entity_type: str, entity_id: int | None = None) -> None:
    actor = user.full_name if user else "System"
    db.add(AuditLog(organization_id=organization_id, user_id=user.id if user else None, actor=actor, action=action, entity_type=entity_type, entity_id=entity_id))


def notify(db: Session, organization_id: int, title: str, message: str, severity: str = "info", user_id: int | None = None) -> None:
    db.add(Notification(organization_id=organization_id, user_id=user_id, title=title, message=message, severity=severity))
