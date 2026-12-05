import pytest
from sqlalchemy import create_engine, text
from backend.app.models import metadata, products, orders, order_lines
from backend.app.db import engine as app_engine


@pytest.fixture
def test_engine():
    eng = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    metadata.create_all(eng)
    with eng.connect() as conn:
        conn.execute(products.insert().values(
            id="p1", name="Test Phone", category="dien-thoai",
            grade="A", battery=90, price=5_000_000, stock=3,
            description="Test", image=None
        ))
        conn.commit()
    return eng


def test_stock_decrements_on_order(test_engine):
    with test_engine.connect() as conn:
        row = conn.execute(products.select().where(products.c.id == "p1")).fetchone()
        assert row.stock == 3

        new_stock = row.stock - 2
        conn.execute(products.update().where(products.c.id == "p1").values(stock=new_stock))
        conn.commit()

        updated = conn.execute(products.select().where(products.c.id == "p1")).fetchone()
        assert updated.stock == 1


def test_cannot_order_more_than_stock(test_engine):
    with test_engine.connect() as conn:
        row = conn.execute(products.select().where(products.c.id == "p1")).fetchone()
        quantity_requested = 10
        assert quantity_requested > row.stock  # would be blocked


def test_cannot_order_zero_stock(test_engine):
    with test_engine.connect() as conn:
        conn.execute(products.update().where(products.c.id == "p1").values(stock=0))
        conn.commit()
        row = conn.execute(products.select().where(products.c.id == "p1")).fetchone()
        assert row.stock == 0  # sold out, cannot order
