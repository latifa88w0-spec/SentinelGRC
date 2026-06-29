from datetime import datetime

from pydantic import BaseModel, EmailStr, field_validator

from app.models import FindingStatus, Role, Severity


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    organization_name: str
    country: str = "Saudi Arabia"
    sector: str = "Technology"

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 12:
            raise ValueError("Password must be at least 12 characters")
        if not any(char.isupper() for char in value) or not any(char.islower() for char in value) or not any(char.isdigit() for char in value):
            raise ValueError("Password must include upper case, lower case, and digits")
        return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    is_active: bool

    class Config:
        from_attributes = True


class MemberOut(UserOut):
    role: Role
    organization_id: int


class MembershipOut(BaseModel):
    organization_id: int
    organization_name: str
    role: Role


class CurrentUserOut(UserOut):
    memberships: list[MembershipOut]


class OrganizationCreate(BaseModel):
    name: str
    country: str
    sector: str
    description: str | None = None


class OrganizationOut(OrganizationCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectCreate(BaseModel):
    organization_id: int
    name: str
    description: str | None = None
    environment: str = "production"


class ProjectOut(ProjectCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class AssetCreate(BaseModel):
    project_id: int
    type: str
    ip_address: str | None = None
    hostname: str
    operating_system: str | None = None
    owner: str | None = None
    environment: str = "production"
    criticality: str = "medium"
    status: str = "active"


class AssetOut(AssetCreate):
    id: int
    last_scan_at: datetime | None = None

    class Config:
        from_attributes = True


class FindingOut(BaseModel):
    id: int
    asset_id: int
    control_id: int | None = None
    assigned_user_id: int | None = None
    severity: Severity
    title: str
    description: str
    recommendation: str
    status: FindingStatus
    created_at: datetime

    class Config:
        from_attributes = True


class FindingUpdate(BaseModel):
    status: FindingStatus | None = None
    assigned_user_id: int | None = None
    control_id: int | None = None


class FrameworkCreate(BaseModel):
    organization_id: int
    name: str
    version: str | None = None
    description: str | None = None


class FrameworkOut(FrameworkCreate):
    id: int

    class Config:
        from_attributes = True


class ControlCreate(BaseModel):
    framework_id: int
    code: str
    title: str
    description: str | None = None
    status: str = "not_assessed"


class ControlOut(ControlCreate):
    id: int

    class Config:
        from_attributes = True


class ControlUpdate(BaseModel):
    code: str | None = None
    title: str | None = None
    description: str | None = None
    status: str | None = None


class ScanOut(BaseModel):
    id: int
    asset_id: int
    status: str
    started_at: datetime
    completed_at: datetime | None = None
    summary: str | None = None

    class Config:
        from_attributes = True


class DashboardOut(BaseModel):
    organizations: int
    projects: int
    assets: int
    findings: int
    compliance_percentage: float
    risk_score: int
    last_scan: datetime | None
    recent_activity: list[dict]
    severity_breakdown: dict[str, int]
    compliance_by_framework: list[dict]


class AiPrompt(BaseModel):
    organization_id: int
    mode: str
    prompt: str
    finding_id: int | None = None
    control_id: int | None = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, value: str) -> str:
        if len(value) < 12:
            raise ValueError("Password must be at least 12 characters")
        if not any(char.isupper() for char in value) or not any(char.islower() for char in value) or not any(char.isdigit() for char in value):
            raise ValueError("Password must include upper case, lower case, and digits")
        return value
