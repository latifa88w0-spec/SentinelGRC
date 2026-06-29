from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, WRITE_ROLES, get_current_user, require_org_role
from app.models import Project, User
from app.schemas import ProjectCreate, ProjectOut
from app.services.audit import log_event

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.get("", response_model=list[ProjectOut])
def list_projects(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    return db.query(Project).filter(Project.organization_id == organization_id).all()


@router.post("", response_model=ProjectOut)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, payload.organization_id, WRITE_ROLES)
    project = Project(**payload.model_dump())
    db.add(project)
    db.flush()
    log_event(db, current_user, payload.organization_id, "Created project", "project", project.id)
    db.commit()
    db.refresh(project)
    return project


def visible_project(db: Session, user: User, project_id: int) -> Project:
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    require_org_role(db, user, project.organization_id, READ_ROLES)
    return project
