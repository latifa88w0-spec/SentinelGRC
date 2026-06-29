from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import get_settings
from app.db.session import Base, engine
from app.routers import ai, assets, audit, auth, compliance, dashboard, findings, notifications, organizations, projects, reports, scans, settings

# بناء الجداول في قاعدة البيانات
Base.metadata.create_all(bind=engine)

# تعريف تطبيق FastAPI الرئيسي وإعداداته
app = FastAPI(title="SentinelGRC API", version="1.0.0")
app_settings = get_settings()

# --- 1. جلب وإعداد الـ Trusted Hosts (أمان نطاق السيرفر) ---
trusted_hosts = [host.strip() for host in app_settings.trusted_hosts.split(",") if host.strip()]
# إضافة الدومينات المحلية، نطاق Render، ونطاق GitHub Pages
trusted_hosts.extend([
    "localhost",
    "127.0.0.1",
    "sentinelgrc-1.onrender.com",  # 👈 هذا الرابط اللي كان ناقص ومسبب الـ 400
    "latifa88w0-spec.github.io"    # 👈 السماح بنطاق جيت هاب هير لحل حظر الهوست
])

app.add_middleware(TrustedHostMiddleware, allowed_hosts=trusted_hosts)


# --- 2. جلب وإعداد الـ CORS (السماح للفرونتد بالاتصال) ---
allowed_origins = [origin.strip() for origin in app_settings.cors_origins.split(",") if origin.strip()]
# إضافة روابط التشغيل المحلي وجيت هاب بيجز الجديدة بالقائمة
allowed_origins.extend([
    "http://localhost:3000",
    "http://localhost:5173",
    "https://latifa88w0-spec.github.io",   # 👈 النطاق الصافي
    "https://latifa88w0-spec.github.io/"   # مع السلاش للاحتياط
])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,  # لتمرير الجلسات والتوكنز بنجاح
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- 3. إعداد الـ Security Headers الـ Middleware ---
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


# --- 4. جميع مسارات الـ API (Routers) ---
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


# --- 5. نقطة فحص الحالة الصحية للسيرفر ---
@app.get("/health")
def health():
    return {"status": "ok", "service": "SentinelGRC"}