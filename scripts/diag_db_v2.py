import os
import sys
import json
from sqlmodel import Session, create_engine, text
from passlib.context import CryptContext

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

def check_schema():
    print(f"--- Schema Check ({engine.name}) ---")
    with Session(engine) as session:
        for table in ["user", "order"]:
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

def test_hashing():
    print("\n--- Hashing Test ---")
    try:
        from passlib.context import CryptContext
        # Try different schemes if bcrypt fails
        schemes = ["bcrypt"]
        pwd_context = CryptContext(schemes=schemes, deprecated="auto")
        pw = "test123"
        print(f"Hashing '{pw}' with bcrypt...")
        h = pwd_context.hash(pw)
        print(f"Success: {h}")
    except Exception as e:
        print(f"Bcrypt Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    check_schema()
    test_hashing()
