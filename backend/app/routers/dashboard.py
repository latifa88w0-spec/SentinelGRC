from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, get_current_user, require_org_role
from app.models import Asset, AuditLog, Finding, Framework, Project, Scan, Severity, User
from app.schemas import DashboardOut
from app.services.risk import calculate_risk_score, compliance_percentage

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardOut)
def dashboard(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    projects = db.query(Project).filter(Project.organization_id == organization_id).all()
    project_ids = [project.id for project in projects]
    assets = db.query(Asset).filter(Asset.project_id.in_(project_ids)).all() if project_ids else []
    asset_ids = [asset.id for asset in assets]
    findings = db.query(Finding).filter(Finding.asset_id.in_(asset_ids)).all() if asset_ids else []
    severity_breakdown = {severity.value: sum(1 for f in findings if f.severity == severity) for severity in Severity}
    frameworks = db.query(Framework).filter(Framework.organization_id == organization_id).all()
    compliance_by_framework = []
    for framework in frameworks:
        total = len(framework.controls)
        passed = sum(1 for control in framework.controls if control.status in {"implemented", "compliant", "monitored"})
        compliance_by_framework.append({"name": framework.name, "percentage": round((passed / total) * 100, 1) if total else 0})
    last_scan = db.query(Scan).join(Asset).filter(Asset.id.in_(asset_ids)).order_by(Scan.started_at.desc()).first() if asset_ids else None
    activity = db.query(AuditLog).filter(AuditLog.organization_id == organization_id).order_by(AuditLog.created_at.desc()).limit(8).all()
    return DashboardOut(
        organizations=len(current_user.memberships),
        projects=len(projects),
        assets=len(assets),
        findings=len(findings),
        compliance_percentage=compliance_percentage(db, organization_id),
        risk_score=calculate_risk_score(db, organization_id),
        last_scan=last_scan.started_at if last_scan else None,
        recent_activity=[{"actor": a.actor, "action": a.action, "entity_type": a.entity_type, "created_at": a.created_at.isoformat()} for a in activity],
        severity_breakdown=severity_breakdown,
        compliance_by_framework=compliance_by_framework,
    )
