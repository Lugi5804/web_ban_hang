import os
import sys
import json
from sqlmodel import Session, create_engine, text

# Load env
from dotenv import load_dotenv
load_dotenv()
load_dotenv(".env.local")

DATABASE_URL = os.environ.get("POSTGRES_URL") or os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    DATABASE_URL = "sqlite:///./test.db"

if "supabase.co" in DATABASE_URL:
    connect_args = {"sslmode": "require"}
else:
    connect_args = {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

def check_order_items():
    print(f"--- OrderItem Schema Check ({engine.name}) ---")
    with Session(engine) as session:
        table = "orderitem"
        print(f"Table: {table}")
        try:
            if engine.name == "sqlite":
                cols = session.exec(text(f"PRAGMA table_info('{table}')")).all()
                for c in cols:
                    print(f"  - {c}")
            else:
                cols = session.exec(text(f"""
                    SELECT column_name, data_type 
                    FROM information_schema.columns 
                    WHERE table_name = '{table}';
                """)).all()
                for c in cols:
                    print(f"  - {c}")
        except Exception as e:
            print(f"  Error: {e}")

if __name__ == "__main__":
    check_order_items()
