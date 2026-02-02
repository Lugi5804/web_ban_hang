from sqlmodel import Session, select, create_engine
import sys
import os

# Add parent directory to path to import api modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from api.models import Product
from api.database import engine

def update_demo():
    with Session(engine) as session:
        product = session.get(Product, 1)
        if product:
            print(f"Old Name: {product.name}")
            product.name = f"{product.name} (DB LIVE)"
            session.add(product)
            session.commit()
            session.refresh(product)
            print(f"New Name: {product.name}")
        else:
            print("Product 1 not found")

if __name__ == "__main__":
    update_demo()
