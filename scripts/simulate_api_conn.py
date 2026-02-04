import os
from sqlmodel import create_engine, text
from dotenv import load_dotenv

load_dotenv()
load_dotenv(".env.local")

DATABASE_URL = os.environ.get("POSTGRES_URL") or os.environ.get("DATABASE_URL")
print(f"DEBUG: RAW DATABASE_URL from env: {DATABASE_URL}")

connect_args = {}
if DATABASE_URL and "supabase.co" in DATABASE_URL:
    connect_args = {"sslmode": "require"}

if not DATABASE_URL:
    print("DEBUG: DATABASE_URL is None, falling back to sqlite")
    DATABASE_URL = "sqlite:///./test.db"

print(f"DEBUG: Trying to connect to {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else 'LOCAL'}")

try:
    engine = create_engine(DATABASE_URL, connect_args=connect_args)
    with engine.connect() as conn:
        print("DEBUG: SUCCESS! Connected to Supabase/Postgres.")
        res = conn.execute(text("SELECT current_database(), current_schema()"))
        print(f"DEBUG: Database info: {res.fetchone()}")
        
        # Check user count
        res = conn.execute(text("SELECT count(*) FROM \"user\""))
        print(f"DEBUG: User count in SQL: {res.fetchone()[0]}")
        
except Exception as e:
    print(f"DEBUG: CONNECTION FAILED: {e}")
    print("DEBUG: This would trigger fallback to SQLite in the app.")
