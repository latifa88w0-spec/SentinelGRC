from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://latifa88w0-spec.github.io",   # 👈 النطاق الصافي (هذا الأهم!)
    "https://latifa88w0-spec.github.io/",  # مع الشرطة المائلة للاحتياط
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,            # يسمح للموقع حقك بالاتصال
    allow_credentials=True,           # ضروري جداً لأن كودك يستخدم credentials: "include"
    allow_methods=["*"],
    allow_headers=["*"],
)
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import get_settings
from app.db.session import Base, engine
from app.routers import ai, assets, audit, auth, compliance, dashboard, findings, notifications, organizations, projects, reports, scans, settings

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SentinelGRC API", version="1.0.0")
app_settings = get_settings()

# جلب الروابط المحددة في الإعدادات مسبقاً
allowed_origins = [origin.strip() for origin in app_settings.cors_origins.split(",") if origin.strip()]
# إضافة رابط موقعكِ في Netlify غصب لمنع خطأ الـ CORS
allowed_origins.append("https://euphonious-vacherin-643817.netlify.app")

# جلب الـ Hosts الموثوقة مسبقاً
trusted_hosts = [host.strip() for host in app_settings.trusted_hosts.split(",") if host.strip()]
# إضافة الدومين الخاص بـ Netlify للـ Trusted Hosts لمنع حظر الطلبات
trusted_hosts.append("euphonious-vacherin-643817.netlify.app")

app.add_middleware(TrustedHostMiddleware, allowed_hosts=trusted_hosts)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    response.headers.setdefault("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; base-uri 'self'")
    if app_settings.environment.lower() == "production":
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
    return response

api_prefix = "/api"
app.include_router(auth.router, prefix=api_prefix)
app.include_router(organizations.router, prefix=api_prefix)
app.include_router(projects.router, prefix=api_prefix)
app.include_router(assets.router, prefix=api_prefix)
app.include_router(scans.router, prefix=api_prefix)
app.include_router(findings.router, prefix=api_prefix)
app.include_router(compliance.router, prefix=api_prefix)
app.include_router(dashboard.router, prefix=api_prefix)
app.include_router(reports.router, prefix=api_prefix)
app.include_router(notifications.router, prefix=api_prefix)
app.include_router(audit.router, prefix=api_prefix)
app.include_router(ai.router, prefix=api_prefix)
app.include_router(settings.router, prefix=api_prefix)


@app.get("/health")
def health():
    return {"status": "ok", "service": "SentinelGRC"}