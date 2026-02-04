import os
import sys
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

def diag():
    print(f"Checking Database: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else 'LOCAL'}")
    
    with Session(engine) as session:
        # Check tables and columns
        for table in ["user", "order"]:
            print(f"\n--- Table: {table} ---")
            try:
                # Get column info
                if "sqlite" in engine.name:
                    res = session.exec(text(f"PRAGMA table_info('{table}')")).all()
                    for r in res:
                        print(f"Col: {r[1]}, Type: {r[2]}")
                else:
                    res = session.exec(text(f"""
                        SELECT column_name, data_type, character_maximum_length 
                        FROM information_schema.columns 
                        WHERE table_name = '{table}';
                    """)).all()
                    for r in res:
                        print(f"Col: {r[0]}, Type: {r[1]}, MaxLen: {r[2]}")
            except Exception as e:
                print(f"Error checking {table}: {e}")

    # Test password hashing
    print("\n--- Testing Password Hashing ---")
    try:
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        test_pw = "admin123"
        hashed = pwd_context.hash(test_pw)
        print(f"Hashed 'admin123' (len {len(hashed)}): {hashed}")
        
        # Test a longer password
        long_pw = "a" * 80
        hashed_long = pwd_context.hash(long_pw)
        print(f"Hashed 80 chars (len {len(hashed_long)}): {hashed_long}")
    except Exception as e:
        print(f"Hashing Error: {e}")

if __name__ == "__main__":
    diag()
