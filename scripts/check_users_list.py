import os
import sys
from sqlmodel import Session, create_engine, text, select
from api.models import User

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

def check_users():
    print(f"--- Checking Users Table ({engine.name}) ---")
    with Session(engine) as session:
        try:
            # Try raw SQL first
            print("Raw SQL Check:")
            res = session.exec(text("SELECT count(*) FROM \"user\"")).first()
            print(f"  Count: {res}")
            
            rows = session.exec(text("SELECT * FROM \"user\" LIMIT 5")).all()
            print(f"  Sample rows (raw): {rows}")
            
            # Try SQLModel
            print("\nSQLModel Check:")
            users = session.exec(select(User)).all()
            print(f"  Count: {len(users)}")
            for u in users[:2]:
                print(f"  - {u.email} (ID: {u.id}, is_admin: {u.is_admin})")
                
        except Exception as e:
            print(f"  Error: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    check_users()
