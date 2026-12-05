from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from .db import engine
from .models import metadata
from .routes.products import router as products_router
from .routes.orders import router as orders_router
from .routes.admin import router as admin_router

app = FastAPI(title="Take Ownership API")

# Middleware first, before any routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB init
metadata.create_all(engine)

# Routers — all under /api prefix so Vite proxy (/api -> :8000) works
app.include_router(products_router, prefix="/api")
app.include_router(orders_router, prefix="/api")
app.include_router(admin_router, prefix="/api")


@app.get("/api/categories")
def list_categories():
    return [
        {"slug": "laptop", "name": "Laptop"},
        {"slug": "dien-thoai", "name": "Điện thoại"},
        {"slug": "may-tinh-bang", "name": "Máy tính bảng"},
        {"slug": "phu-kien", "name": "Phụ kiện"},
    ]


@app.get("/api/grades")
def list_grades():
    return [
        {"code": "A", "name": "Như mới"},
        {"code": "B", "name": "Trầy nhẹ"},
        {"code": "C", "name": "Trầy rõ"},
        {"code": "Parts", "name": "Lấy linh kiện"},
    ]


# Static files last (mount closes the router)
SEED_IMAGES = Path(__file__).parent.parent.parent / "seed" / "images"
app.mount("/images", StaticFiles(directory=SEED_IMAGES), name="images")
