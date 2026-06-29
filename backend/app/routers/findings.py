from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, WRITE_ROLES, get_current_user, require_org_role
from app.models import Asset, Finding, Project, User
from app.schemas import FindingOut, FindingUpdate
from app.services.audit import log_event

router = APIRouter(prefix="/findings", tags=["Findings"])


@router.get("", response_model=list[FindingOut])
def list_findings(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    return db.query(Finding).join(Asset).join(Project).filter(Project.organization_id == organization_id).order_by(Finding.created_at.desc()).all()


@router.patch("/{finding_id}", response_model=FindingOut)
def update_finding(finding_id: int, payload: FindingUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    finding = db.get(Finding, finding_id)
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")
    org_id = finding.asset.project.organization_id
    require_org_role(db, current_user, org_id, WRITE_ROLES)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(finding, key, value)
    log_event(db, current_user, org_id, "Updated finding", "finding", finding.id)
    db.commit()
    db.refresh(finding)
    return finding
