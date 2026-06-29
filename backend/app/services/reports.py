from pathlib import Path

from openpyxl import Workbook
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from sqlalchemy.orm import Session

from app.models import Asset, Finding, Project
from app.services.risk import calculate_risk_score, compliance_percentage


def create_pdf_report(db: Session, organization_id: int, output_dir: str = "reports") -> Path:
    Path(output_dir).mkdir(exist_ok=True)
    path = Path(output_dir) / f"executive-report-org-{organization_id}.pdf"
    pdf = canvas.Canvas(str(path), pagesize=A4)
    width, height = A4
    risk = calculate_risk_score(db, organization_id)
    compliance = compliance_percentage(db, organization_id)
    findings = db.query(Finding).join(Asset).join(Project).filter(Project.organization_id == organization_id).all()
    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(40, height - 60, "Executive Cybersecurity GRC Report")
    pdf.setFont("Helvetica", 11)
    pdf.drawString(40, height - 95, f"Risk Score: {risk}/100")
    pdf.drawString(40, height - 115, f"Compliance: {compliance}%")
    pdf.drawString(40, height - 135, f"Open Findings: {len(findings)}")
    y = height - 180
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(40, y, "Top Findings")
    pdf.setFont("Helvetica", 10)
    for finding in findings[:12]:
        y -= 20
        pdf.drawString(50, y, f"[{finding.severity.value.upper()}] {finding.title} - Asset #{finding.asset_id}")
    pdf.showPage()
    pdf.save()
    return path


def create_excel_report(db: Session, organization_id: int, output_dir: str = "reports") -> Path:
    Path(output_dir).mkdir(exist_ok=True)
    path = Path(output_dir) / f"findings-org-{organization_id}.xlsx"
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Findings"
    sheet.append(["ID", "Severity", "Title", "Status", "Asset", "Recommendation"])
    findings = db.query(Finding).join(Asset).join(Project).filter(Project.organization_id == organization_id).all()
    for finding in findings:
        sheet.append([finding.id, finding.severity.value, finding.title, finding.status.value, finding.asset.hostname, finding.recommendation])
    workbook.save(path)
    return path
