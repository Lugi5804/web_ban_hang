
import os
import psycopg2
from dotenv import load_dotenv

load_dotenv(".env.local")

url = os.environ.get("DATABASE_URL")
if not url:
    print("DATABASE_URL not found in .env.local")
    exit(1)

legacy_tables = [
    "user", "category", "product", "supplier", "order", 
    "orderitem", "orderitems", "siteconfig", "producsts"
]

print(f"Connecting to database...")
try:
    conn = psycopg2.connect(url)
    cur = conn.cursor()
    
    for table in legacy_tables:
        try:
            # Check if exists
            cur.execute(f"SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = '{table}')")
            exists = cur.fetchone()[0]
            if exists:
                print(f"Dropping table: {table}")
                cur.execute(f"DROP TABLE \"{table}\" CASCADE")
                conn.commit()
                print(f"  - OK")
            else:
                print(f"Table not found: {table}")
        except Exception as e:
            conn.rollback()
            print(f"  - Error dropping {table}: {e}")
            
    cur.close()
    conn.close()
    print("\nCleanup finished!")
except Exception as e:
    print(f"Connection Error: {e}")
