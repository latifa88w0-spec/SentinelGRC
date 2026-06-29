from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, get_current_user, require_org_role
from app.models import User
from app.schemas import AiPrompt
from app.services.ai import assistant_response

router = APIRouter(prefix="/ai", tags=["AI Assistant"])


@router.post("/assistant")
def assistant(payload: AiPrompt, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, payload.organization_id, READ_ROLES)
    return {"answer": assistant_response(db, payload.mode, payload.prompt, payload.finding_id, payload.control_id)}
