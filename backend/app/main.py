import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routers import health
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title=settings.APP_NAME)

# Allow CORS for frontend domain in production via env
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/health", tags=["health"]) 
from app.api.routers import imports as import_router
app.include_router(import_router.router, prefix="/api/import", tags=["import"]) 

from app.api.routers import dashboard as dashboard_router
from app.api.routers import districts as districts_router
from app.api.routers import evidence as evidence_router
from app.api.routers import grants as grants_router
from app.api.routers import schools as schools_router
from app.api.routers import copilot as copilot_router

app.include_router(dashboard_router.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(districts_router.router, prefix="/api/districts", tags=["districts"])
app.include_router(schools_router.router, prefix="/api/schools", tags=["schools"])
app.include_router(grants_router.router, prefix="/api/grants", tags=["grants"])
app.include_router(evidence_router.router, prefix="/api/evidence", tags=["evidence"])
app.include_router(copilot_router.router, prefix="/api/copilot", tags=["copilot"])


@app.get("/api")
async def root():
    return {"status": "ok", "service": settings.APP_NAME}
