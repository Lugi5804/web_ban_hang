
from api.database import engine
from sqlalchemy import text
from sqlmodel import Session

def check_tables():
    tables_to_check = [
        ("category", "categories"),
        ("order", "orders"),
        ("orderitem", "order_items"),
        ("product", "products"),
        ("supplier", "suppliers"),
        ("user", "users"),
        ("siteconfig", "site_config")
    ]
    
    results = {}
    with engine.connect() as conn:
        all_tables = conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")).all()
        existing_tables = [t[0] for t in all_tables]
        results["all_tables"] = existing_tables
        
        counts = {}
        for table in existing_tables:
            try:
                count = conn.execute(text(f"SELECT count(*) FROM \"{table}\"")).scalar()
                counts[table] = count
            except Exception as e:
                counts[table] = f"Error: {str(e)}"
        results["counts"] = counts
    
    print("--- Database Table Status ---")
    for old, new in tables_to_check:
        old_count = counts.get(old, "Not found")
        new_count = counts.get(new, "Not found")
        print(f"{old}: {old_count} vs {new}: {new_count}")
    
    print("\n--- All Tables ---")
    for t in existing_tables:
        print(f"- {t}: {counts.get(t)}")

if __name__ == "__main__":
    check_tables()
