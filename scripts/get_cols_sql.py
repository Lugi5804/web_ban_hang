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

def get_cols():
    print(f"Connecting to: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else 'LOCAL'}")
    try:
        with engine.connect() as conn:
            # Try to get columns for 'user'
            print("\nColumns for 'user':")
            res = conn.execute(text("""
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'user' 
                AND table_schema = 'public';
            """))
            for r in res:
                print(f"  - {r[0]} ({r[1]})")

            # Try to get columns for 'order'
            print("\nColumns for 'order':")
            res = conn.execute(text("""
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'order' 
                AND table_schema = 'public';
            """))
            for r in res:
                print(f"  - {r[0]} ({r[1]})")
                
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    get_cols()
