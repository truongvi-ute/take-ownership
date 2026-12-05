from sqlalchemy import Table, Column, Integer, String, Text, Float
from .db import metadata

products_table = Table(
    "products", metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String, nullable=False),
    # category: Laptop | Phone | Tablet | Accessory
    Column("category", String, nullable=False),
    # grade: A | B | C | Parts
    Column("grade", String, nullable=False),
    # battery 0-100, null for Accessory
    Column("battery", Integer, nullable=True),
    # price in VND (integer)
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    # relative path under seed/images/, e.g. "seed/images/macbook-air-m1.jpg"
    Column("image", String, nullable=True),
)

orders_table = Table(
    "orders", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    # status: New | Shipping | Completed | Cancelled
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines_table = Table(
    "order_lines", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", Integer, nullable=False),
    Column("product_name", String, nullable=False),
    Column("unit_price", Integer, nullable=False),
    Column("quantity", Integer, nullable=False),
)
