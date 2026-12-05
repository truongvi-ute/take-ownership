from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, insert, update
from sqlalchemy.engine import Connection
from pydantic import BaseModel
from typing import List
from datetime import datetime, timezone
import uuid

from ..db import get_conn
from ..models import products_table, orders_table, order_lines_table
from ..rules import calc_total, check_stock

router = APIRouter()


class OrderLineIn(BaseModel):
    product_id: int
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[OrderLineIn]


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_orders(conn: Connection = Depends(get_conn)):
    rows = conn.execute(
        select(orders_table).order_by(orders_table.c.id.desc())
    ).fetchall()
    result = []
    for row in rows:
        order = row_to_dict(row)
        lines = conn.execute(
            select(order_lines_table).where(order_lines_table.c.order_id == order["id"])
        ).fetchall()
        order["lines"] = [row_to_dict(l) for l in lines]
        result.append(order)
    return result


@router.post("", status_code=201)
def create_order(data: OrderIn, conn: Connection = Depends(get_conn)):
    # Validate and fetch products
    items = []
    subtotal = 0
    for line in data.lines:
        product = conn.execute(
            select(products_table).where(products_table.c.id == line.product_id)
        ).fetchone()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")
        p = row_to_dict(product)
        if not check_stock(p["stock"], line.quantity):
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {p['name']} (available: {p['stock']})"
            )
        items.append({"product": p, "quantity": line.quantity})
        subtotal += p["price"] * line.quantity

    totals = calc_total(subtotal)
    code = "TO-" + uuid.uuid4().hex[:8].upper()
    created_at = datetime.now(timezone.utc).isoformat()

    order_id = conn.execute(
        insert(orders_table).values(
            code=code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            shipping_fee=totals["shipping_fee"],
            total=totals["total"],
            status="New",
            created_at=created_at,
        )
    ).inserted_primary_key[0]

    # Insert lines and reduce stock
    for item in items:
        conn.execute(insert(order_lines_table).values(
            order_id=order_id,
            product_id=item["product"]["id"],
            product_name=item["product"]["name"],
            unit_price=item["product"]["price"],
            quantity=item["quantity"],
        ))
        conn.execute(
            update(products_table)
            .where(products_table.c.id == item["product"]["id"])
            .values(stock=item["product"]["stock"] - item["quantity"])
        )

    conn.commit()
    return {"code": code, "total": totals["total"], "shipping_fee": totals["shipping_fee"]}
