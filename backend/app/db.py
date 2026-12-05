from sqlalchemy import create_engine, MetaData
from pathlib import Path

DB_PATH = Path(__file__).parent.parent.parent / "data.db"
engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()
