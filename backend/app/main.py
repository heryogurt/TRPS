from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse

from app.routes import auth as auth_routes
from app.routes import tests as tests_routes
from app.routes import teacher as teacher_routes

app = FastAPI(title="BST API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

app.include_router(auth_routes.router, prefix="/api")
app.include_router(tests_routes.router, prefix="/api")
app.include_router(teacher_routes.router, prefix="/api")

@app.get("/health")
def health():
    return {"ok": True}

FRONT_DIR = Path(__file__).resolve().parents[2] / "frontend" / "dist"
FRONT_ROOT = Path(__file__).resolve().parents[2] / "frontend"

app.mount("/assets", StaticFiles(directory=str(FRONT_DIR / "assets")), name="assets")

IMAGES_DIR = FRONT_ROOT / "public" / "images"
app.mount("/images", StaticFiles(directory=str(IMAGES_DIR)), name="images")


@app.get("/{full_path:path}")
def spa_fallback(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(404, "Not Found")

    index_file = FRONT_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(404, "index.html not found; run `npm run build` in frontend")

    return HTMLResponse(index_file.read_text(encoding="utf-8"))