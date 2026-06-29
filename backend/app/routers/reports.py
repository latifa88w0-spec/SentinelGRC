from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.deps import READ_ROLES, get_current_user, require_org_role
from app.models import User
from app.services.reports import create_excel_report, create_pdf_report

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.post("/pdf")
def pdf_report(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    path = create_pdf_report(db, organization_id)
    return FileResponse(path, media_type="application/pdf", filename=path.name)


@router.post("/excel")
def excel_report(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    path = create_excel_report(db, organization_id)
    return FileResponse(path, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", filename=path.name)


@router.post("/executive")
def executive_report(organization_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    require_org_role(db, current_user, organization_id, READ_ROLES)
    path = create_pdf_report(db, organization_id)
    return FileResponse(path, media_type="application/pdf", filename=path.name)
