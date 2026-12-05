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
