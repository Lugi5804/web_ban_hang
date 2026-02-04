import os
from sqlalchemy import create_engine, text
from sqlalchemy.engine import reflection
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

def inspect_db():
    print(f"Inspecting DB: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else 'LOCAL'}")
    insp = reflection.Inspector.from_engine(engine)
    tables = insp.get_table_names()
    print(f"Tables: {tables}")
    
    for table_name in tables:
        if table_name.lower() in ['user', 'order']:
            print(f"\nColumns for table '{table_name}':")
            columns = insp.get_columns(table_name)
            for col in columns:
                print(f"  - {col['name']} ({col['type']})")

if __name__ == "__main__":
    inspect_db()
