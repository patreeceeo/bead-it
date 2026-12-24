from fastapi import FastAPI
from pathlib import Path
from fastapi.staticfiles import StaticFiles

app = FastAPI()

@app.get("/api/health")
def get_health() -> dict[str, str]:
    return {"status": "ok"}

dist = Path(__file__).resolve().parents[3] / "frontend" / "dist"
if dist.exists():
    app.mount("/", StaticFiles(directory=dist, html=True))
