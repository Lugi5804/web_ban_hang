import os
from sqlmodel import create_engine, SQLModel, Session
from dotenv import load_dotenv

load_dotenv()
load_dotenv(".env.local")

# For Vercel Postgres, the env var is POSTGRES_URL or DATABASE_URL
DATABASE_URL = os.environ.get("POSTGRES_URL") or os.environ.get("DATABASE_URL")

# Fallback for local development if no DB is provided
if not DATABASE_URL:
    # If running on Vercel (read-only FS), use in-memory DB to avoid crash
    if os.environ.get("VERCEL"):
        print("WARNING: POSTGRES_URL missing. Using in-memory SQLite.")
        DATABASE_URL = "sqlite://"
    else:
        DATABASE_URL = "sqlite:///./test.db"
        
    # Convert postgresql:// to postgresql+psycopg2:// for SQLModel/SQLAlchemy if needed
    if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Ensure SSL is used for remote connections (Supabase)
connect_args = {}
if "supabase.co" in DATABASE_URL:
    connect_args = {"sslmode": "require"}

print(f"Connecting to DB: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else 'LOCAL/SQLITE'}")

try:
    engine = create_engine(DATABASE_URL, echo=True, pool_pre_ping=True, connect_args=connect_args)
    # Test connection immediately
    with engine.connect() as conn:
        pass
    print("Database connection successful!")
except Exception as e:
    print(f"DATABASE CONNECTION ERROR: {e}")
    # DO NOT fall back to local SQLite silently if we intended to use Supabase
    if "supabase.co" in str(DATABASE_URL):
        print("CRITICAL: Failed to connect to Supabase. Seeding and data persistence will NOT work correctly.")
        # We still initialize the engine but let further calls fail with clear errors
        # Or better yet, we can't really "continue" normally.
    else:
        # Only fallback if it was already local
        DATABASE_URL = "sqlite:///./test.db"
        print(f"Falling back to local SQLite: {DATABASE_URL}")
        connect_args = {}
        engine = create_engine(DATABASE_URL, echo=True, connect_args=connect_args)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
