from datetime import datetime, timedelta

from app.core.security import hash_password
from app.db.session import Base, SessionLocal, engine
from app.models import Asset, AuditLog, Control, Finding, Framework, Membership, Notification, Organization, Project, Role, Severity, User


def run() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).filter(User.email == "admin@sentinelgrc.com").first():
            print("Seed data already exists.")
            return

        user = User(email="admin@sentinelgrc.com", full_name="Ahmed Al-Qahtani", hashed_password=hash_password("Sentinel@12345"))
        org = Organization(name="Google", country="Saudi Arabia", sector="Technology", description="Regional cloud, office, and application security program.")
        db.add_all([user, org])
        db.flush()
        db.add(Membership(user_id=user.id, organization_id=org.id, role=Role.org_admin))

        projects = [
            Project(organization_id=org.id, name="Saudi Office", description="Corporate network and endpoints.", environment="corporate"),
            Project(organization_id=org.id, name="AWS Production", description="Production cloud workloads.", environment="production"),
            Project(organization_id=org.id, name="Azure Development", description="Engineering and staging workloads.", environment="development"),
        ]
        db.add_all(projects)
        db.flush()

        assets = [
            Asset(project_id=projects[0].id, type="Firewall", ip_address="10.10.1.1", hostname="riyadh-fw-01.google.local", operating_system="PAN-OS", owner="Network Team", environment="corporate", criticality="critical", status="active", last_scan_at=datetime.utcnow() - timedelta(hours=2)),
            Asset(project_id=projects[1].id, type="API", ip_address="34.117.20.10", hostname="api.production.example.com", operating_system="Linux", owner="Platform Team", environment="production", criticality="critical", status="active", last_scan_at=datetime.utcnow() - timedelta(hours=3)),
            Asset(project_id=projects[1].id, type="Database", ip_address="10.40.2.15", hostname="payments-db-01", operating_system="PostgreSQL", owner="Payments Squad", environment="production", criticality="high", status="active", last_scan_at=datetime.utcnow() - timedelta(days=1)),
            Asset(project_id=projects[2].id, type="Application", ip_address="10.60.5.20", hostname="dev-portal-01", operating_system="Ubuntu 22.04", owner="Engineering", environment="development", criticality="medium", status="active", last_scan_at=datetime.utcnow() - timedelta(days=2)),
        ]
        db.add_all(assets)
        db.flush()

        frameworks = [
            Framework(organization_id=org.id, name="ISO 27001", version="2022", description="Information security management system controls."),
            Framework(organization_id=org.id, name="NIST CSF", version="2.0", description="Govern, identify, protect, detect, respond, and recover."),
            Framework(organization_id=org.id, name="CIS Controls", version="8", description="Prioritized safeguards against common attacks."),
            Framework(organization_id=org.id, name="PCI DSS", version="4.0", description="Cardholder data environment protection."),
        ]
        db.add_all(frameworks)
        db.flush()

        controls = [
            Control(framework_id=frameworks[0].id, code="A.8.8", title="Management of technical vulnerabilities", status="monitored", description="Technical vulnerabilities are identified, evaluated, and remediated."),
            Control(framework_id=frameworks[0].id, code="A.5.15", title="Access control", status="implemented", description="Access is restricted according to business and security requirements."),
            Control(framework_id=frameworks[1].id, code="ID.AM", title="Asset Management", status="monitored", description="Assets are inventoried and prioritized."),
            Control(framework_id=frameworks[1].id, code="PR.AC", title="Identity Management and Access Control", status="partial", description="Access to assets is limited to authorized users."),
            Control(framework_id=frameworks[2].id, code="CIS 7", title="Continuous Vulnerability Management", status="partial", description="Find, assess, and remediate vulnerabilities."),
            Control(framework_id=frameworks[3].id, code="11.3", title="External vulnerability scans", status="not_assessed", description="External scans are performed and findings remediated."),
        ]
        db.add_all(controls)
        db.flush()

        findings = [
            Finding(asset_id=assets[0].id, control_id=controls[4].id, severity=Severity.high, title="Remote administration exposed", description="Administrative service is reachable from a broad network range.", recommendation="Restrict exposure through ACLs, VPN, and just-in-time privileged access."),
            Finding(asset_id=assets[1].id, control_id=controls[0].id, severity=Severity.medium, title="Missing Content-Security-Policy", description="The public API gateway does not return a CSP header.", recommendation="Add a strict CSP at the edge and validate against application requirements."),
            Finding(asset_id=assets[2].id, control_id=controls[5].id, severity=Severity.critical, title="Database subnet lacks evidence of quarterly scan", description="PCI evidence is missing for the latest quarterly vulnerability scan.", recommendation="Run authenticated scan, remediate critical findings, and upload the attestation."),
            Finding(asset_id=assets[3].id, control_id=controls[3].id, severity=Severity.low, title="Development portal uses weak referrer policy", description="Referrer-Policy is not configured.", recommendation="Set Referrer-Policy to strict-origin-when-cross-origin or stricter."),
        ]
        db.add_all(findings)

        db.add_all([
            Notification(organization_id=org.id, title="New critical finding", message="Database subnet requires PCI scan evidence.", severity="critical"),
            Notification(organization_id=org.id, title="Scan completed", message="AWS Production scan completed with 2 new findings.", severity="success"),
            AuditLog(organization_id=org.id, user_id=user.id, actor=user.full_name, action="Created Asset", entity_type="asset", entity_id=assets[1].id),
            AuditLog(organization_id=org.id, user_id=user.id, actor=user.full_name, action="Uploaded Evidence", entity_type="control", entity_id=controls[0].id),
            AuditLog(organization_id=org.id, user_id=user.id, actor=user.full_name, action="Completed Scan", entity_type="scan", entity_id=1),
        ])
        db.commit()
        print("Seed data created.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
