from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db
from app.deps import READ_ROLES, WRITE_ROLES, get_current_user, require_org_role
from app.models import Control, Evidence, Framework, User
from app.schemas import ControlCreate, ControlOut, ControlUpdate, FrameworkCreate, FrameworkOut
from app.services.audit import log_event

router = APIRouter(prefix="/compliance", tags=["Compliance"])

ALLOWED_EVIDENCE_TYPES = {
    "application/pdf": ".pdf",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
}
MAX_EVIDENCE_BYTES = 10 * 1024 * 1024


@router.get("/frameworks", response_model=list[FrameworkOut])
def list_frameworks(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    return db.query(Framework).filter(Framework.organization_id == organization_id).all()


@router.post("/frameworks", response_model=FrameworkOut)
def create_framework(payload: FrameworkCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, payload.organization_id, WRITE_ROLES)
    framework = Framework(**payload.model_dump())
    db.add(framework)
    db.flush()
    log_event(db, current_user, payload.organization_id, "Created framework", "framework", framework.id)
    db.commit()
    db.refresh(framework)
    return framework


@router.get("/controls", response_model=list[ControlOut])
def list_controls(framework_id: int | None = None, organization_id: int | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if framework_id:
        framework = db.get(Framework, framework_id)
        if not framework:
            raise HTTPException(status_code=404, detail="Framework not found")
        require_org_role(db, current_user, framework.organization_id, READ_ROLES)
        return db.query(Control).filter(Control.framework_id == framework_id).all()
    if organization_id:
        require_org_role(db, current_user, organization_id, READ_ROLES)
        return db.query(Control).join(Framework).filter(Framework.organization_id == organization_id).all()
    raise HTTPException(status_code=400, detail="framework_id or organization_id is required")


@router.post("/controls", response_model=ControlOut)
def create_control(payload: ControlCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    framework = db.get(Framework, payload.framework_id)
    if not framework:
        raise HTTPException(status_code=404, detail="Framework not found")
    require_org_role(db, current_user, framework.organization_id, WRITE_ROLES)
    control = Control(**payload.model_dump())
    db.add(control)
    db.flush()
    log_event(db, current_user, framework.organization_id, "Created control", "control", control.id)
    db.commit()
    db.refresh(control)
    return control


@router.patch("/controls/{control_id}", response_model=ControlOut)
def update_control(control_id: int, payload: ControlUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    control = db.get(Control, control_id)
    if not control:
        raise HTTPException(status_code=404, detail="Control not found")
    org_id = control.framework.organization_id
    require_org_role(db, current_user, org_id, WRITE_ROLES)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(control, key, value)
    log_event(db, current_user, org_id, "Updated control", "control", control.id)
    db.commit()
    db.refresh(control)
    return control


@router.post("/controls/{control_id}/evidence")
def upload_evidence(control_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    control = db.get(Control, control_id)
    if not control:
        raise HTTPException(status_code=404, detail="Control not found")
    org_id = control.framework.organization_id
    require_org_role(db, current_user, org_id, WRITE_ROLES)
    if file.content_type not in ALLOWED_EVIDENCE_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported evidence type")
    content = file.file.read()
    if len(content) > MAX_EVIDENCE_BYTES:
        raise HTTPException(status_code=400, detail="Evidence file is too large")
    upload_dir = Path(get_settings().upload_dir) / str(org_id) / str(control_id)
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_filename = f"{uuid4().hex}{ALLOWED_EVIDENCE_TYPES[file.content_type]}"
    target = upload_dir / safe_filename
    target.write_bytes(content)
    evidence = Evidence(control_id=control.id, uploaded_by_id=current_user.id, filename=file.filename or safe_filename, content_type=file.content_type or "application/octet-stream", storage_path=str(target))
    db.add(evidence)
    log_event(db, current_user, org_id, "Uploaded evidence", "control", control.id)
    db.commit()
    return {"id": evidence.id, "filename": evidence.filename}
