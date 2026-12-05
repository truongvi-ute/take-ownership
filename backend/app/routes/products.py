from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select
from ..db import engine
from ..models import products
from typing import Optional

router = APIRouter(prefix="/products", tags=["products"])


def product_row_to_dict(row):
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": f"/images/{row.image.split('/')[-1]}" if row.image else None,
    }


@router.get("")
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    grade: Optional[str] = Query(None),
):
    with engine.connect() as conn:
        q = select(products)
        rows = conn.execute(q).fetchall()

    result = [product_row_to_dict(r) for r in rows]

    if search:
        s = search.lower()
        result = [p for p in result if s in p["name"].lower()]
    if category:
        result = [p for p in result if p["category"] == category]
    if grade:
        result = [p for p in result if p["grade"] == grade]

    return result


@router.get("/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_row_to_dict(row)
