from sqlalchemy.orm import Session

from app.models import Asset, Control, Finding, FindingStatus, Framework, Project, Severity

SEVERITY_WEIGHT = {
    Severity.critical: 10,
    Severity.high: 7,
    Severity.medium: 4,
    Severity.low: 2,
}

CRITICALITY_WEIGHT = {
    "critical": 1.4,
    "high": 1.2,
    "medium": 1.0,
    "low": 0.8,
}


def compliance_percentage(db: Session, organization_id: int) -> float:
    controls = (
        db.query(Control)
        .join(Framework, Framework.id == Control.framework_id)
        .filter(Framework.organization_id == organization_id)
        .all()
    )
    if not controls:
        return 0
    passed = sum(1 for control in controls if control.status in {"implemented", "compliant", "monitored"})
    return round((passed / len(controls)) * 100, 1)


def calculate_risk_score(db: Session, organization_id: int) -> int:
    findings = (
        db.query(Finding)
        .join(Asset, Asset.id == Finding.asset_id)
        .filter(Finding.status != FindingStatus.remediated)
        .join(Project, Project.id == Asset.project_id)
        .filter(Project.organization_id == organization_id)
        .all()
    )
    raw = 0.0
    for finding in findings:
        raw += SEVERITY_WEIGHT[finding.severity] * CRITICALITY_WEIGHT.get(finding.asset.criticality, 1.0)
    compliance_gap = max(0, 100 - compliance_percentage(db, organization_id)) / 10
    score = min(100, int((raw * 2.6) + compliance_gap))
    return score
