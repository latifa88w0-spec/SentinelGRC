from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, WRITE_ROLES, get_current_user, require_org_role
from app.models import Asset, Project, Scan, User
from app.schemas import ScanOut
from app.services.audit import log_event
from app.services.scanner import run_asset_scan

router = APIRouter(prefix="/scans", tags=["Scanner"])


@router.post("/assets/{asset_id}", response_model=ScanOut)
def scan_asset(asset_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    asset = db.get(Asset, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    require_org_role(db, current_user, asset.project.organization_id, WRITE_ROLES)
    scan = run_asset_scan(db, asset)
    log_event(db, current_user, asset.project.organization_id, "Completed scan", "scan", scan.id)
    db.commit()
    db.refresh(scan)
    return scan


@router.get("", response_model=list[ScanOut])
def list_scans(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    return db.query(Scan).join(Asset).join(Project, Project.id == Asset.project_id).filter(Project.organization_id == organization_id).order_by(Scan.started_at.desc()).limit(50).all()
