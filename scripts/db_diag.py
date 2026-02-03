import os
import sys
import traceback

# Add the project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlmodel import Session, select, create_engine
from api.database import engine
from api.models import User, Order, OrderItem, Product, SiteConfig, Category, Supplier

def check_db():
    print("Forcing table creation...")
    from api.database import create_db_and_tables
    create_db_and_tables()
    
    print("Checking tables...")
    try:
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        print(f"Tables found: {tables}")
        
        for table in tables:
            columns = [c['name'] for c in inspector.get_columns(table)]
            print(f"Table {table} columns: {columns}")
            
    except Exception as e:
        print(f"Error checking tables: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    check_db()
