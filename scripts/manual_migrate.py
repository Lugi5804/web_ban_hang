import os
from sqlalchemy import create_engine, text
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

def manual_migrate():
    print(f"Manual Migrate DB: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else 'LOCAL'}")
    
    with engine.connect() as conn:
        # User table
        try:
            print("Checking/Adding phone to 'user'...")
            conn.execute(text("ALTER TABLE \"user\" ADD COLUMN IF NOT EXISTS phone VARCHAR"))
            conn.commit()
            print("  Done or already exists.")
        except Exception as e:
            print(f"  Error on 'user': {e}")
            
        # Order table
        try:
            print("Checking/Adding phone to 'order'...")
            conn.execute(text("ALTER TABLE \"order\" ADD COLUMN IF NOT EXISTS phone VARCHAR"))
            conn.commit()
            print("  Done or already exists.")
        except Exception as e:
            print(f"  Error on 'order': {e}")

if __name__ == "__main__":
    manual_migrate()
