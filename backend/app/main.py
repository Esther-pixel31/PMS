from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import properties, units, locations, tenants, leases, invoices, water_readings, organization, payments, reports

app = FastAPI(title="Property Management System API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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



@app.get("/health")
def health_check():
    return {"status": "ok"}