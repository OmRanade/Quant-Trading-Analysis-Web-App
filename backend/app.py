from fastapi import FastAPI
from api.auth import router as auth_router
from api.analytics import router as analytics_router
from api.alerts import router as alerts_router
from api.export import router as export_router
from api.llm import router as llm_router
from fastapi.middleware.cors import CORSMiddleware
from api import ticks, dashboard, resampled  # Add these imports


app = FastAPI(title="Quant Analytics Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite frontend
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(analytics_router)
app.include_router(alerts_router)
app.include_router(export_router)
app.include_router(llm_router)
app.include_router(ticks.router)     # Add these lines
app.include_router(dashboard.router)
app.include_router(resampled.router)

@app.get("/")
def health():
    return {"status": "running"}
