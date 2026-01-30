import sys
import os
from sqlalchemy import text
from dotenv import load_dotenv

# Add current directory to path
sys.path.append(os.getcwd())

# Explicitly load .env.local
load_dotenv('.env.local')

try:
    from api.database import engine
    
    # Check if we are actually using Postgres
    if 'sqlite' in str(engine.url):
        print(f"WARNING: Still falling back to SQLite: {engine.url}")
        print("DATABASE_URL env var found:", os.environ.get('DATABASE_URL'))
    else:
        print(f"Connecting to: {engine.url}")
    
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))
        print("Connection successful!")
        print(f"Result: {result.fetchone()}")
except Exception as e:
    with open('db_log.txt', 'w', encoding='utf-8') as f:
        f.write("--- CONNECTION ERROR ---\n")
        f.write(str(e) + "\n")
        f.write("------------------------\n")
        import traceback
        traceback.print_exc(file=f)
    print("Error detailed in db_log.txt")
    sys.exit(1)
