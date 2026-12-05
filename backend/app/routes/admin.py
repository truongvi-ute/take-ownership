from fastapi import APIRouter, HTTPException
from sqlalchemy import select, desc
from pydantic import BaseModel
from typing import Optional
import uuid
from ..db import engine
from ..models import products, orders, order_lines

router = APIRouter(prefix="/admin", tags=["admin"])


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


@router.get("/products")
def admin_list_products():
    with engine.connect() as conn:
        rows = conn.execute(select(products)).fetchall()
    return [dict(r._mapping) for r in rows]


@router.post("/products")
def admin_create_product(data: ProductIn):
    new_id = "d" + uuid.uuid4().hex[:6]
    with engine.begin() as conn:
        conn.execute(products.insert().values(
            id=new_id,
            name=data.name,
            category=data.category,
            grade=data.grade,
            battery=data.battery,
            price=data.price,
            stock=data.stock,
            description=data.description,
            image=data.image,
        ))
    return {"id": new_id}


@router.put("/products/{product_id}")
def admin_update_product(product_id: str, data: ProductIn):
    with engine.begin() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
        if not row:
            raise HTTPException(404, "Product not found")
        conn.execute(
            products.update().where(products.c.id == product_id).values(
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                description=data.description,
                image=data.image,
            )
        )
    return {"ok": True}


@router.get("/orders")
def admin_list_orders():
    with engine.connect() as conn:
        order_rows = conn.execute(select(orders).order_by(desc(orders.c.created_at))).fetchall()
        line_rows = conn.execute(select(order_lines)).fetchall()

    lines_by_order = {}
    for line in line_rows:
        lines_by_order.setdefault(line.order_id, []).append({
            "product_id": line.product_id,
            "product_name": line.product_name,
            "unit_price": line.unit_price,
            "quantity": line.quantity,
        })

    result = []
    for o in order_rows:
        d = dict(o._mapping)
        d["lines"] = lines_by_order.get(o.id, [])
        result.append(d)
    return result


VALID_STATUSES = ["New", "Shipping", "Completed", "Cancelled"]


class StatusUpdate(BaseModel):
    status: str


@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: int, data: StatusUpdate):
    if data.status not in VALID_STATUSES:
        raise HTTPException(400, f"Invalid status. Must be one of: {VALID_STATUSES}")

    with engine.begin() as conn:
        order_row = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        if not order_row:
            raise HTTPException(404, "Order not found")

        old_status = order_row.status
        new_status = data.status

        # Restore stock when moving TO Cancelled
        if new_status == "Cancelled" and old_status != "Cancelled":
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).fetchall()
            for line in lines:
                product_row = conn.execute(
                    select(products).where(products.c.id == line.product_id)
                ).fetchone()
                if product_row:
                    conn.execute(
                        products.update()
                        .where(products.c.id == line.product_id)
                        .values(stock=product_row.stock + line.quantity)
                    )

        # Deduct stock again when moving FROM Cancelled back to active
        if old_status == "Cancelled" and new_status != "Cancelled":
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).fetchall()
            for line in lines:
                product_row = conn.execute(
                    select(products).where(products.c.id == line.product_id)
                ).fetchone()
                if product_row:
                    if product_row.stock < line.quantity:
                        raise HTTPException(400, f"Not enough stock to restore order for {line.product_name}")
                    conn.execute(
                        products.update()
                        .where(products.c.id == line.product_id)
                        .values(stock=product_row.stock - line.quantity)
                    )

        conn.execute(
            orders.update().where(orders.c.id == order_id).values(status=new_status)
        )

    return {"ok": True, "status": new_status}


@router.get("/overview")
def admin_overview():
    """Revenue, order count, low-stock products (stock <= 3)."""
    with engine.connect() as conn:
        order_rows = conn.execute(select(orders)).fetchall()
        product_rows = conn.execute(select(products)).fetchall()

    revenue = sum(o.total for o in order_rows if o.status != "Cancelled")
    total_orders = len(order_rows)
    active_orders = sum(1 for o in order_rows if o.status not in ("Cancelled", "Completed"))

    low_stock = [
        {"id": p.id, "name": p.name, "stock": p.stock, "category": p.category}
        for p in product_rows if p.stock <= 3
    ]

    return {
        "revenue": revenue,
        "total_orders": total_orders,
        "active_orders": active_orders,
        "low_stock": low_stock,
    }
