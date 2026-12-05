from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from pydantic import BaseModel
from typing import List
import uuid
from ..db import engine
from ..models import products, orders, order_lines
from ..shipping import calculate_total

router = APIRouter(tags=["orders"])


def order_to_dict(o, lines):
    d = dict(o._mapping)
    d["lines"] = [dict(l._mapping) for l in lines]
    return d


class CartLine(BaseModel):
    product_id: str
    quantity: int


class CheckoutRequest(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[CartLine]


@router.post("/checkout")
def checkout(req: CheckoutRequest):
    if not req.customer_name.strip():
        raise HTTPException(400, "Name is required")
    if not req.customer_phone.strip():
        raise HTTPException(400, "Phone is required")
    if not req.customer_email.strip():
        raise HTTPException(400, "Email is required")
    if not req.customer_address.strip():
        raise HTTPException(400, "Address is required")
    if not req.lines:
        raise HTTPException(400, "Cart is empty")

    with engine.begin() as conn:
        subtotal = 0
        line_data = []

        for line in req.lines:
            row = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).fetchone()
            if not row:
                raise HTTPException(400, f"Product {line.product_id} not found")
            if row.stock == 0:
                raise HTTPException(400, f"{row.name} is sold out")
            if line.quantity > row.stock:
                raise HTTPException(400, f"{row.name} only has {row.stock} in stock")

            subtotal += row.price * line.quantity
            line_data.append({
                "product_id": row.id,
                "product_name": row.name,
                "unit_price": row.price,
                "quantity": line.quantity,
                "stock": row.stock,
            })

        shipping_fee, total = calculate_total(subtotal)
        order_code = "TO-" + uuid.uuid4().hex[:8].upper()

        result = conn.execute(orders.insert().values(
            code=order_code,
            customer_name=req.customer_name,
            customer_phone=req.customer_phone,
            customer_email=req.customer_email,
            customer_address=req.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
        ))
        order_id = result.inserted_primary_key[0]

        for ld in line_data:
            conn.execute(order_lines.insert().values(
                order_id=order_id,
                product_id=ld["product_id"],
                product_name=ld["product_name"],
                unit_price=ld["unit_price"],
                quantity=ld["quantity"],
            ))
            conn.execute(
                products.update()
                .where(products.c.id == ld["product_id"])
                .values(stock=ld["stock"] - ld["quantity"])
            )

    return {"order_code": order_code, "total": total, "shipping_fee": shipping_fee}


@router.get("/orders/lookup")
def lookup_orders_by_phone(phone: str):
    """Customer order lookup by phone number."""
    if not phone.strip():
        raise HTTPException(400, "Phone number is required")
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders)
            .where(orders.c.customer_phone == phone.strip())
            .order_by(orders.c.id.desc())
        ).fetchall()
        if not order_rows:
            return []
        line_rows = conn.execute(select(order_lines)).fetchall()

    lines_by_order = {}
    for line in line_rows:
        lines_by_order.setdefault(line.order_id, []).append(dict(line._mapping))

    result = []
    for o in order_rows:
        d = dict(o._mapping)
        d["lines"] = lines_by_order.get(o.id, [])
        result.append(d)
    return result
