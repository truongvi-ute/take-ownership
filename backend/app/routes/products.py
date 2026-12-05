from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, insert, update
from sqlalchemy.engine import Connection
from pydantic import BaseModel
from typing import Optional
from ..db import get_conn
from ..models import products_table

router = APIRouter()


class ProductIn(BaseModel):
    name: str
    category: str  # Laptop | Phone | Tablet | Accessory
    grade: str     # A | B | C | Parts
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    conn: Connection = Depends(get_conn),
):
    q = select(products_table)
    if search:
        q = q.where(products_table.c.name.ilike(f"%{search}%"))
    if category:
        q = q.where(products_table.c.category == category)
    if grade:
        q = q.where(products_table.c.grade == grade)
    rows = conn.execute(q).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: int, conn: Connection = Depends(get_conn)):
    row = conn.execute(
        select(products_table).where(products_table.c.id == product_id)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(data: ProductIn, conn: Connection = Depends(get_conn)):
    result = conn.execute(insert(products_table).values(**data.model_dump()))
    conn.commit()
    return {"id": result.inserted_primary_key[0]}


@router.put("/{product_id}")
def update_product(product_id: int, data: ProductIn, conn: Connection = Depends(get_conn)):
    row = conn.execute(
        select(products_table).where(products_table.c.id == product_id)
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    conn.execute(
        update(products_table)
        .where(products_table.c.id == product_id)
        .values(**data.model_dump())
    )
    conn.commit()
    return {"ok": True}
