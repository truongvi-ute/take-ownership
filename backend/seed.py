"""Reset DB to seed data. Run with: uv run python backend/seed.py"""
import json
from pathlib import Path
from sqlalchemy import delete, insert

# Bootstrap app context so models are registered
import sys
sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app.db import engine, metadata
from backend.app.models import products_table, orders_table, order_lines_table

SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"

CATEGORY_MAP = {
    "laptop": "Laptop",
    "dien-thoai": "Phone",
    "may-tinh-bang": "Tablet",
    "phu-kien": "Accessory",
}

def run():
    metadata.create_all(engine)
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    with engine.begin() as conn:
        conn.execute(delete(order_lines_table))
        conn.execute(delete(orders_table))
        conn.execute(delete(products_table))
        for i, p in enumerate(data["products"], start=1):
            conn.execute(insert(products_table).values(
                id=i,
                name=p["name"],
                category=CATEGORY_MAP.get(p["category"], p["category"]),
                grade=p["grade"],
                battery=p["battery"],
                price=p["price"],
                stock=p["stock"],
                description=p.get("description"),
                image=p.get("image"),
            ))
    print(f"Seeded {len(data['products'])} products. Orders cleared.")

if __name__ == "__main__":
    run()
