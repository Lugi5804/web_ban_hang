import requests
import json

BASE_URL = "http://localhost:8000" # Or wherever the API is running, but I can't reach localhost. 
# I'll use a direct call using the app object if possible, but simpler is just to call the function via python script.

import os
from sqlmodel import Session, create_engine, select
from api.models import Order, OrderCreate, OrderItemCreate
from api.index import create_order
from api.database import engine

def simulate_checkout():
    print("--- Simulating Checkout ---")
    order_data = OrderCreate(
        user_email="test_user@example.com",
        total_amount=100000,
        address="123 Test St",
        phone="0987654321",
        items=[
            OrderItemCreate(product_id=1, quantity=1, price=100000)
        ]
    )
    
    try:
        from sqlmodel import Session
        with Session(engine) as session:
            res = create_order(order_data=order_data, session=session)
            print(f"Success: {res}")
    except Exception as e:
        print(f"Checkout Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    simulate_checkout()
