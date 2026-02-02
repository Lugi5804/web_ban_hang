
import os
from sqlmodel import create_engine, text
from dotenv import load_dotenv

# Manually load env from .env.local because python-dotenv might not look there by default if not configured
load_dotenv('.env.local')

DATABASE_URL = os.environ.get("POSTGRES_URL") or os.environ.get("DATABASE_URL")

print(f"DATABASE_URL found: {DATABASE_URL is not None}")

if not DATABASE_URL:
    print("Error: No DATABASE_URL found")
    exit(1)

if "supabase.co" in DATABASE_URL:
    print("Detected Supabase URL")
    connect_args = {"sslmode": "require"}
else:
    connect_args = {}

try:
    engine = create_engine(DATABASE_URL, connect_args=connect_args)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        print(f"Connection successful! Result: {result.fetchone()}")
except Exception as e:
    print(f"Connection failed: {e}")
