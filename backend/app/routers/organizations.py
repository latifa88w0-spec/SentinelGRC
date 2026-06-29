from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import ADMIN_ROLES, READ_ROLES, get_current_user, require_org_role
from app.models import Membership, Organization, Role, User
from app.schemas import MemberOut, OrganizationCreate, OrganizationOut
from app.services.audit import log_event

router = APIRouter(prefix="/organizations", tags=["Organizations"])


@router.get("", response_model=list[OrganizationOut])
def list_organizations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return [membership.organization for membership in current_user.memberships]


@router.post("", response_model=OrganizationOut)
def create_organization(payload: OrganizationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    organization = Organization(**payload.model_dump())
    db.add(organization)
    db.flush()
    db.add(Membership(user_id=current_user.id, organization_id=organization.id, role=Role.org_admin))
    log_event(db, current_user, organization.id, "Created organization", "organization", organization.id)
    db.commit()
    db.refresh(organization)
    return organization


@router.get("/{organization_id}", response_model=OrganizationOut)
def get_organization(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, {Role.platform_admin, Role.org_admin, Role.security_analyst, Role.auditor, Role.viewer})
    return db.get(Organization, organization_id)


@router.get("/{organization_id}/members", response_model=list[MemberOut])
def list_members(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    memberships = db.query(Membership).filter(Membership.organization_id == organization_id).all()
    return [
        MemberOut(
            id=membership.user.id,
            email=membership.user.email,
            full_name=membership.user.full_name,
            is_active=membership.user.is_active,
            role=membership.role,
            organization_id=organization_id,
        )
        for membership in memberships
    ]


@router.put("/{organization_id}", response_model=OrganizationOut)
def update_organization(organization_id: int, payload: OrganizationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, ADMIN_ROLES)
    organization = db.get(Organization, organization_id)
    for key, value in payload.model_dump().items():
        setattr(organization, key, value)
    log_event(db, current_user, organization_id, "Updated organization", "organization", organization_id)
    db.commit()
    db.refresh(organization)
    return organization
