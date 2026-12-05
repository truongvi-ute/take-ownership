from sqlalchemy import create_engine, MetaData
from pathlib import Path

DB_PATH = Path(__file__).parent.parent.parent / "take_ownership.db"
engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()

def get_conn():
    with engine.connect() as conn:
        yield conn

def init_db():
    from .models import products_table, orders_table, order_lines_table
    metadata.create_all(engine)
