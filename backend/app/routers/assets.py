from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, WRITE_ROLES, get_current_user, require_org_role
from app.models import Asset, Project, User
from app.schemas import AssetCreate, AssetOut
from app.services.audit import log_event

router = APIRouter(prefix="/assets", tags=["Assets"])


@router.get("", response_model=list[AssetOut])
def list_assets(project_id: int | None = None, organization_id: int | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    query = db.query(Asset).join(Project)
    if project_id:
        project = db.get(Project, project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        require_org_role(db, current_user, project.organization_id, READ_ROLES)
        return query.filter(Asset.project_id == project_id).all()
    if organization_id:
        require_org_role(db, current_user, organization_id, READ_ROLES)
        return query.filter(Project.organization_id == organization_id).all()
    allowed_orgs = [m.organization_id for m in current_user.memberships]
    return query.filter(Project.organization_id.in_(allowed_orgs)).all()


@router.post("", response_model=AssetOut)
def create_asset(payload: AssetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    project = db.get(Project, payload.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    require_org_role(db, current_user, project.organization_id, WRITE_ROLES)
    asset = Asset(**payload.model_dump())
    db.add(asset)
    db.flush()
    log_event(db, current_user, project.organization_id, "Created asset", "asset", asset.id)
    db.commit()
    db.refresh(asset)
    return asset


@router.get("/{asset_id}", response_model=AssetOut)
def get_asset(asset_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    asset = db.get(Asset, asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    require_org_role(db, current_user, asset.project.organization_id, READ_ROLES)
    return asset
