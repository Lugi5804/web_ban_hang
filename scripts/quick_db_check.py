
import os
import psycopg2
from dotenv import load_dotenv

load_dotenv(".env.local")

url = os.environ.get("DATABASE_URL")
if not url:
    print("DATABASE_URL not found in .env.local")
    exit(1)

# Clean url for print
print(f"Connecting to: {url.split('@')[-1]}")

try:
    conn = psycopg2.connect(url)
    cur = conn.cursor()
    
    tables_to_check = [
        ("category", "categories"),
        ("order", "orders"),
        ("orderitem", "order_items"),
        ("product", "products"),
        ("supplier", "suppliers"),
        ("user", "users"),
        ("siteconfig", "site_config")
    ]
    
    print("\nTable counts:")
    for old, new in tables_to_check:
        try:
            cur.execute(f"SELECT count(*) FROM \"{old}\"")
            old_count = cur.fetchone()[0]
        except:
            conn.rollback()
            old_count = "N/A"
            
        try:
            cur.execute(f"SELECT count(*) FROM \"{new}\"")
            new_count = cur.fetchone()[0]
        except:
            conn.rollback()
            new_count = "N/A"
            
        print(f"{old}: {old_count} | {new}: {new_count}")
        
    cur.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
