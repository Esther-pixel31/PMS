from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import properties, units, locations, tenants, leases, invoices, water_readings, organization, payments, reports, auth, users, dashboard, billing
from app.routers import lease_documents, expenses, statements, admin, mpesa, support, electricity_readings, notifications, search
from app.routers import settings as settings_router
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.limiter import limiter
from app.core.config import settings

app = FastAPI(
    title="Property Management System API", version="0.1.0",
    docs_url="/docs" if settings.api_docs_enabled else None,
    redoc_url="/redoc" if settings.api_docs_enabled else None,
    openapi_url="/openapi.json" if settings.api_docs_enabled else None,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

allowed_origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]

@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Strict-Transport-Security", "max-age=31536000")
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(properties.router, prefix="/api/v1")
app.include_router(units.router, prefix="/api/v1")
app.include_router(locations.router, prefix="/api/v1")
app.include_router(organization.router, prefix="/api/v1")
app.include_router(leases.router, prefix="/api/v1")
app.include_router(invoices.router, prefix="/api/v1")
app.include_router(water_readings.router, prefix="/api/v1")
app.include_router(tenants.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(billing.router, prefix="/api/v1")
app.include_router(lease_documents.router, prefix="/api/v1")
app.include_router(expenses.router, prefix="/api/v1")
app.include_router(statements.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(mpesa.router, prefix="/api/v1")
app.include_router(support.router, prefix="/api/v1")
app.include_router(electricity_readings.router, prefix="/api/v1")
app.include_router(notifications.router, prefix="/api/v1")
app.include_router(search.router, prefix="/api/v1")
app.include_router(settings_router.router, prefix="/api/v1")

@app.get("/health")
def health_check():
    return {"status": "ok"}