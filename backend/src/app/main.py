from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.cors import allowed_origins
from app.database import init_db
from app.health import router as health_router
from app.routers import chart, daily, journal, profile, reflection

app = FastAPI(
    title="Astr-OS API",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(profile.router, prefix="/api")
app.include_router(chart.router, prefix="/api")
app.include_router(daily.router, prefix="/api")
app.include_router(journal.router, prefix="/api")
app.include_router(reflection.router, prefix="/api")


@app.on_event("startup")
def on_startup() -> None:
    # Import models so SQLModel metadata picks up declared tables.
    from app import models as _models  # noqa: F401

    init_db()
