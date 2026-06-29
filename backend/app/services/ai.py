from sqlalchemy.orm import Session

from app.models import Control, Finding


def assistant_response(db: Session, mode: str, prompt: str, finding_id: int | None = None, control_id: int | None = None) -> str:
    context = ""
    if finding_id:
        finding = db.get(Finding, finding_id)
        if finding:
            context = f"Finding: {finding.title}. Severity: {finding.severity.value}. Recommendation: {finding.recommendation}."
    if control_id:
        control = db.get(Control, control_id)
        if control:
            context = f"Control: {control.code} - {control.title}. {control.description or ''}"

    if mode == "remediation":
        return f"{context}\n\nRecommended remediation plan:\n1. Validate exposure and business owner.\n2. Apply the least disruptive compensating control first.\n3. Implement the permanent fix in a controlled change window.\n4. Re-scan the asset and attach evidence to the mapped control.\n5. Monitor for recurrence through notifications and audit logs."
    if mode == "explain_control":
        return f"{context}\n\nThis control exists to prove that security requirements are designed, implemented, evidenced, and continuously monitored. Map findings to it, upload evidence, and keep its status aligned with testing results."
    if mode == "report_summary":
        return f"Executive summary: {prompt}\n\nThe current posture should be reviewed through three lenses: critical findings, high-value assets, and compliance gaps. Prioritize issues that combine severe exposure with critical assets."
    return f"{context}\n\nAI analysis: {prompt}\n\nFocus on root cause, risk impact, owner assignment, measurable remediation, and verification evidence."
