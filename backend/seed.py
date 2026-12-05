"""Reset the database to seed data and delete all orders."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app.db import engine
from backend.app.models import metadata, products, orders, order_lines

SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


def seed():
    metadata.create_all(engine)
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))

    with engine.begin() as conn:
        conn.execute(order_lines.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())

        for p in data["products"]:
            conn.execute(products.insert().values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description"),
                image=p.get("image"),
            ))

    print(f"Seeded {len(data['products'])} products. All orders deleted.")


if __name__ == "__main__":
    seed()
