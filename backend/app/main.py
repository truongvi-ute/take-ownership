from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from .db import init_db
from .routes import products, orders

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
SEED_IMAGES = Path(__file__).parent.parent.parent / "seed" / "images"
app.mount("/images", StaticFiles(directory=str(SEED_IMAGES)), name="images")

app.include_router(products.router, prefix="/api/products", tags=["products"])
app.include_router(orders.router, prefix="/api/orders", tags=["orders"])


@app.on_event("startup")
def on_startup():
    init_db()
