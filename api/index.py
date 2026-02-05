from fastapi import FastAPI, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Optional
import uvicorn
import sys
import os
import google.generativeai as genai
from pydantic import BaseModel

# Fix import paths for Vercel vs Local
try:
    from .database import get_session, create_db_and_tables, engine
    from .models import Product, News, Category, SiteConfig, Supplier, User, Order, OrderItem
except ImportError:
    # If Vercel runs this as top-level script, try absolute imports or different path
    try:
        from api.database import get_session, create_db_and_tables, engine
        from api.models import Product, News, Category, SiteConfig, Supplier, User, Order, OrderItem
    except ImportError:
        # Last resort for direct execution inside api folder
        sys.path.append(os.path.dirname(os.path.abspath(__file__)))
        from database import get_session, create_db_and_tables, engine
        from models import Product, News, Category, SiteConfig, Supplier, User, Order, OrderItem

app = FastAPI()

@app.on_event("startup")
def on_startup():
    from sqlalchemy import text
    from .database import engine
    print(f"--- API STARTUP: Connecting to {engine.url.host or 'local'} ---")
    try:
        create_db_and_tables()
        
        # Robust Migration: Use direct connection to avoid session/transaction issues
        with engine.connect() as conn:
            # Table Renaming Migration Plan:
            # user -> users
            # order -> orders
            # orderitem -> order_items
            # category -> categories
            # product -> products
            # news -> news (stays same but ensure __tablename__ is set)
            # siteconfig -> site_config
            # supplier -> suppliers

            to_migrate = [
                ("user", "users"),
                ("order", "orders"),
                ("orderitem", "order_items"),
                ("category", "categories"),
                ("product", "products"),
                ("siteconfig", "site_config"),
                ("supplier", "suppliers")
            ]

            for old, new in to_migrate:
                try:
                    # Check if old exists and new is empty
                    old_exists = conn.execute(text(f"SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = '{old}')")).scalar()
                    if old_exists:
                        print(f"Found legacy '{old}' table. Checking for migration to '{new}'...")
                        new_count = conn.execute(text(f"SELECT count(*) FROM \"{new}\"")).scalar()
                        old_count = conn.execute(text(f"SELECT count(*) FROM \"{old}\"")).scalar()
                        if new_count == 0 and old_count > 0:
                            print(f"Migrating {old_count} records from {old} to {new}...")
                            conn.execute(text(f"INSERT INTO \"{new}\" SELECT * FROM \"{old}\""))
                            conn.commit()
                            print(f"Migration: {old} -> {new} SUCCESS")
                except Exception as e:
                    print(f"Migration Error ({old}->{new}): {e}")

            # Ensure phone column on users and orders
            for table in ["users", "orders"]:
                try:
                    conn.execute(text(f"ALTER TABLE \"{table}\" ADD COLUMN IF NOT EXISTS phone VARCHAR"))
                    conn.commit()
                except Exception as e:
                    print(f"Field Migration Error ({table}): {e}")


        # Seed default admin if empty
        with Session(engine) as session:
            print("Checking if admin@admin.com exists...")
            admin = session.exec(select(User).where(User.email == "admin@admin.com")).first()
            if not admin:
                print("Seeding default admin...")
                from passlib.context import CryptContext
                pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
                new_admin = User(
                    email="admin@admin.com",
                    full_name="Administrator",
                    hashed_password=pwd_context.hash("admin123"),
                    is_admin=True
                )
                session.add(new_admin)
                session.commit()
                print("SUCCESS: Default admin created: admin@admin.com / admin123")
            else:
                print(f"Admin already exists: {admin.email}")
    except Exception as e:
        print(f"Startup Error: {e}")
        import traceback
        print(traceback.format_exc())
        pass

@app.get("/api")
def root_api():
    return {"message": "Luongxeom Shop API is running"}

@app.get("/api/debug")
def debug_env():
    import os
    from .database import engine, DATABASE_URL
    
    # Check if we are using SQLite while a remote URL was intended
    is_remote_intended = DATABASE_URL and "supabase.co" in str(DATABASE_URL)
    is_fallback = "sqlite" in engine.name and is_remote_intended
    
    return {
        "vercel_env": os.environ.get("VERCEL"),
        "has_database_url": bool(os.environ.get("DATABASE_URL")),
        "has_postgres_url": bool(os.environ.get("POSTGRES_URL")),
        "active_db_type": engine.name,
        "db_host": engine.url.host or "local",
        "is_fallback_mode": is_fallback,
        "connection_hint": "If is_fallback_mode is true, your database connection is failing DNS or Auth and the app used a local file instead. DATA WILL BE LOST on Vercel redeploy." if is_fallback else "Connected correctly."
    }

@app.get("/api/seed")
def seed_data(session: Session = Depends(get_session)):
    import traceback
    from .database import engine 
    try:
        create_db_and_tables()
        
        db_type = engine.name # 'sqlite' or 'postgresql'
        
        # Check if data exists
        if session.exec(select(Category)).first():
             return {
                "message": "Database already seeded", 
                "db_type": db_type,
                "note": "If db_type is 'sqlite' on Vercel, you are NOT connected to Supabase."
            }
    except Exception as e:
        return {"error": str(e), "traceback": traceback.format_exc(), "hint": "Check if POSTGRES_URL is correct in Vercel Settings"}

    # 1. Categories
    categories = [
        Category(name="Ổ cắm & Công tắc", slug="o-cam-cong-tac"),
        Category(name="Đèn chiếu sáng", slug="den-chieu-sang"),
        Category(name="Dây cáp điện", slug="day-cap-dien"),
        Category(name="Thiết bị đóng cắt", slug="thiet-bi-dong-cat"),
        Category(name="Phụ kiện", slug="phu-kien"),
    ]
    for c in categories:
        session.add(c)
    session.commit()

    # Re-fetch categories to get IDs
    cats = {c.slug: c.id for c in session.exec(select(Category)).all()}

    # 2. Products
    products = [
        Product(
            name="Công tắc cảm ứng Panasonic", 
            slug="cong-tac-cam-ung-panasonic",
            description="Công tắc thông minh, mặt kính cường lực, điều khiển từ xa.", 
            price=850000, 
            image_url="https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800",
            category_id=cats["o-cam-cong-tac"],
            is_featured=True,
            stock=100
        ),
        Product(
            name="Đèn LED Downlight Philips", 
            slug="den-led-downlight-philips",
            description="Đèn LED âm trần, ánh sáng trung tính, tiết kiệm điện.", 
            price=120000, 
            image_url="https://images.unsplash.com/photo-1565814636199-ae8133055c1c?q=80&w=800",
            category_id=cats["den-chieu-sang"],
            is_featured=True,
            stock=200
        ),
        Product(
            name="Aptomat Schneider 32A", 
            slug="aptomat-schneider-32a",
            description="Cầu dao tự động, bảo vệ quá tải và ngắn mạch.", 
            price=210000, 
            image_url="https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=800",
            category_id=cats["thiet-bi-dong-cat"],
            is_featured=False,
            stock=50
        ),
        Product(
            name="Dây điện PVC 2x2.5 Cadivi", 
            slug="day-dien-pvc-cadivi",
            description="Dây cáp điện dân dụng, lõi đồng chất lượng cao.", 
            price=15000, 
            image_url="https://images.unsplash.com/photo-1610494162455-2ae29fa76a26?q=80&w=800",
            category_id=cats["day-cap-dien"],
            is_featured=True,
            stock=1000
        )
    ]
    for p in products:
        session.add(p)

    # 3. News
    news_items = [
        News(
            title="Xu hướng nhà thông minh 2026",
            slug="xu-huong-nha-thong-minh-2026",
            content="Khám phá các thiết bị điện thông minh mới nhất...",
            thumbnail_url="https://images.unsplash.com/photo-1558002038-1091a166111c?q=80&w=800",
            author="Admin"
        ),
        News(
            title="Cách chọn đèn LED phù hợp",
            slug="cach-chon-den-led",
            content="Hướng dẫn lựa chọn đèn LED cho phòng khách và phòng ngủ...",
            thumbnail_url="https://images.unsplash.com/photo-1565814636199-ae8133055c1c?q=80&w=800",
            author="Admin"
        )
    ]
    for n in news_items:
        session.add(n)
        
    session.commit()
    from .database import engine
    return {
        "message": "Database seeded successfully", 
        "products": len(products), 
        "categories": len(categories),
        "db_type": engine.name,
        "note": "If db_type is 'sqlite' on Vercel, check POSTGRES_URL env var."
    }

# --- Categories ---
@app.get("/api/categories", response_model=List[Category])
def get_categories(session: Session = Depends(get_session)):
    return session.exec(select(Category)).all()

@app.post("/api/categories", response_model=Category)
def create_category(category: Category, session: Session = Depends(get_session)):
    import re
    if not category.slug:
        # Simple slugify
        category.slug = re.sub(r'[^\w\s-]', '', category.name.lower()).strip().replace(' ', '-')
    
    session.add(category)
    session.commit()
    session.refresh(category)
    return category

# --- Products ---
@app.get("/api/products", response_model=List[Product])
def get_products(
    category_id: Optional[int] = None, 
    search: Optional[str] = None,
    session: Session = Depends(get_session)
):
    statement = select(Product)
    if category_id:
        statement = statement.where(Product.category_id == category_id)
    if search:
        statement = statement.where(Product.name.contains(search))
    return session.exec(statement).all()

@app.get("/api/products/{product_id}", response_model=Product)
def get_product(product_id: int, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.post("/api/products", response_model=Product)
def create_product(product: Product, session: Session = Depends(get_session)):
    import re
    if not product.slug:
        # Simple slugify
        product.slug = re.sub(r'[^\w\s-]', '', product.name.lower()).strip().replace(' ', '-')
        
    session.add(product)
    session.commit()
    session.refresh(product)
    return product

@app.put("/api/products/{product_id}", response_model=Product)
def update_product(product_id: int, product_data: Product, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    product_dict = product_data.dict(exclude_unset=True)
    # Avoid overwriting ID
    if "id" in product_dict:
        del product_dict["id"]
        
    for key, value in product_dict.items():
        setattr(product, key, value)
        
    session.add(product)
    session.commit()
    session.refresh(product)
    return product

@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    session.delete(product)
    session.commit()
    return {"message": "Product deleted successfully"}

# --- Categories ---
@app.get("/api/categories", response_model=List[Category])
def get_categories(session: Session = Depends(get_session)):
    return session.exec(select(Category)).all()

# --- News ---
@app.get("/api/news", response_model=List[News])
def get_news(session: Session = Depends(get_session)):
    return session.exec(select(News).order_by(News.created_at.desc())).all()

@app.get("/api/news/{news_id}", response_model=News)
def get_news_item(news_id: int, session: Session = Depends(get_session)):
    news = session.get(News, news_id)
    if not news:
        raise HTTPException(status_code=404, detail="News not found")
    return news

@app.post("/api/news", response_model=News)
def create_news(news: News, session: Session = Depends(get_session)):
    session.add(news)
    session.commit()
    session.refresh(news)
    return news

@app.put("/api/news/{news_id}", response_model=News)
def update_news(news_id: int, news_data: News, session: Session = Depends(get_session)):
    news = session.get(News, news_id)
    if not news:
        raise HTTPException(status_code=404, detail="News not found")
        
    news_dict = news_data.dict(exclude_unset=True)
    if "id" in news_dict:
        del news_dict["id"]
        
    for key, value in news_dict.items():
        setattr(news, key, value)
        
    session.add(news)
    session.commit()
    session.refresh(news)
    return news

@app.delete("/api/news/{news_id}")
def delete_news(news_id: int, session: Session = Depends(get_session)):
    news = session.get(News, news_id)
    if not news:
        raise HTTPException(status_code=404, detail="News not found")
    session.delete(news)
    session.commit()
    return {"message": "News deleted successfully"}

# --- Site Config ---
@app.get("/api/config")
def get_config(session: Session = Depends(get_session)):
    configs = session.exec(select(SiteConfig)).all()
    return {c.key: c.value for c in configs}

@app.post("/api/config")
def update_config(config_data: dict, session: Session = Depends(get_session)):
    for key, value in config_data.items():
        config = session.exec(select(SiteConfig).where(SiteConfig.key == key)).first()
        if config:
            config.value = str(value)
            session.add(config)
        else:
            new_config = SiteConfig(key=key, value=str(value))
            session.add(new_config)
    session.commit()
    return {"message": "Config updated successfully"}

# --- Users ---
@app.get("/api/users", response_model=List[User])
def get_users(session: Session = Depends(get_session)):
    import traceback
    from .database import engine
    try:
        print(f"Fetching users from {engine.url.host or 'local'}...")
        users = session.exec(select(User)).all()
        print(f"Fetched {len(users)} users from database")
        return users
    except Exception as e:
        print(f"Error fetching users: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/api/users")
def create_user(user_data: dict, session: Session = Depends(get_session)):
    import traceback
    from sqlalchemy.exc import IntegrityError
    try:
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
        
        # Filter out fields that are not in the User model or should be auto-generated
        allowed_fields = {"email", "full_name", "hashed_password", "phone", "billing_address", "avatar_url", "is_admin"}
        filtered_data = {k: v for k, v in user_data.items() if k in allowed_fields}
        
        # Hash password if provided
        if "hashed_password" in filtered_data:
            filtered_data["hashed_password"] = pwd_context.hash(filtered_data["hashed_password"])
        
        user = User(**filtered_data)
        session.add(user)
        session.commit()
        session.refresh(user)
        return user
    except IntegrityError:
        session.rollback()
        raise HTTPException(status_code=400, detail="Email đã tồn tại trong hệ thống")
    except Exception as e:
        session.rollback()
        print(f"Create user error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/users/{user_id}")
def update_user(user_id: int, user_data: dict, session: Session = Depends(get_session)):
    import traceback
    try:
        user = session.get(User, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user_dict = user_data.copy()
        allowed_fields = {"email", "full_name", "phone", "billing_address", "avatar_url", "is_admin", "hashed_password"}
        
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
        
        for key, value in user_dict.items():
            if key in allowed_fields:
                if key == "hashed_password" and value:
                    value = pwd_context.hash(value)
                setattr(user, key, value)
            
        session.add(user)
        session.commit()
        session.refresh(user)
        return user
    except Exception as e:
        session.rollback()
        print(f"Update user error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/users/{user_id}")
def delete_user(user_id: int, session: Session = Depends(get_session)):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    session.delete(user)
    session.commit()
    return {"message": "User deleted successfully"}

@app.put("/api/profile")
def update_profile(profile_data: dict, session: Session = Depends(get_session)):
    email = profile_data.get("email")
    if not email:
        return {"error": "Email is required"}, 400
    
    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        # Create user if it doesn't exist (sync from Supabase)
        user = User(
            email=email,
            full_name=profile_data.get("full_name", "User"),
            hashed_password="EXTERNAL_AUTH", # Managed by Supabase
            phone=profile_data.get("phone"),
            billing_address=profile_data.get("billing_address"),
            avatar_url=profile_data.get("avatar_url")
        )
        session.add(user)
    else:
        user.full_name = profile_data.get("full_name", user.full_name)
        user.phone = profile_data.get("phone", user.phone)
        user.billing_address = profile_data.get("billing_address", user.billing_address)
        user.avatar_url = profile_data.get("avatar_url", user.avatar_url)
    
    session.commit()
    session.refresh(user)
    return user

@app.get("/api/profile")
def get_profile(email: str, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        return {"error": "User not found"}, 404
    return user

# --- Suppliers ---
@app.get("/api/suppliers", response_model=List[Supplier])
def get_suppliers(session: Session = Depends(get_session)):
    return session.exec(select(Supplier)).all()

@app.post("/api/suppliers", response_model=Supplier)
def create_supplier(supplier: Supplier, session: Session = Depends(get_session)):
    session.add(supplier)
    session.commit()
    session.refresh(supplier)
    return supplier

@app.put("/api/suppliers/{supplier_id}")
def update_supplier(supplier_id: int, supplier_data: dict, session: Session = Depends(get_session)):
    supplier = session.get(Supplier, supplier_id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    
    for key, value in supplier_data.items():
        if key != "id":
            setattr(supplier, key, value)
        
    session.add(supplier)
    session.commit()
    session.refresh(supplier)
    return supplier

@app.delete("/api/suppliers/{supplier_id}")
def delete_supplier(supplier_id: int, session: Session = Depends(get_session)):
    supplier = session.get(Supplier, supplier_id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    session.delete(supplier)
    session.commit()
    return {"message": "Supplier deleted successfully"}

# Health check
@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.get("/api/check-db")
def check_db(session: Session = Depends(get_session)):
    from sqlalchemy import text
    try:
        session.exec(text("SELECT 1"))
        from .database import engine
        return {
            "status": "connected",
            "db": engine.name,
            "url_host": engine.url.host if engine.url.host else "local"
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

# --- Search ---
@app.get("/api/search")
def search(q: str, session: Session = Depends(get_session)):
    if not q:
        return {"products": [], "news": []}
    
    # Use ilike for case-insensitive search in Postgres
    products = session.exec(select(Product).where(Product.name.ilike(f"%{q}%"))).all()
    news = session.exec(select(News).where(News.title.ilike(f"%{q}%"))).all()
    
    return {
        "products": products[:5], # Limit to 5
        "news": news[:3]          # Limit to 3
    }

# --- Orders ---
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int
    price: float

class OrderCreate(BaseModel):
    user_email: str
    total_amount: float
    address: str
    phone: str
    items: List[OrderItemCreate]

@app.post("/api/orders")
def create_order(order_data: OrderCreate, session: Session = Depends(get_session)):
    import traceback
    try:
        # 1. Create Order
        print(f"Creating order for {order_data.user_email}")
        new_order = Order(
            user_email=order_data.user_email,
            total_amount=order_data.total_amount,
            address=order_data.address,
            phone=order_data.phone,
            status="pending"
        )
        print("Order object initialized successfully")
        # Check if user exists in database to link user_id and sync profile
        user = session.exec(select(User).where(User.email == order_data.user_email)).first()
        if user:
            new_order.user_id = user.id
            # Sync profile data from order
            user.phone = order_data.phone or user.phone
            user.billing_address = order_data.address or user.billing_address
            session.add(user)
            print(f"Synced profile for {user.email}")
            
        session.add(new_order)
        session.flush() # Get the ID
        
        # 2. Create Order Items
        for item in order_data.items:
            order_item = OrderItem(
                order_id=new_order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                price=item.price
            )
            session.add(order_item)
            
        session.commit()
        session.refresh(new_order)
        return {"message": "Order created successfully", "order_id": new_order.id}
    except Exception as e:
        session.rollback()
        print(f"Order creation error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/orders")
def get_orders(email: str, session: Session = Depends(get_session)):
    statement = select(Order).where(Order.user_email == email).order_by(Order.created_at.desc())
    return session.exec(statement).all()

@app.get("/api/admin/orders")
def get_admin_orders(session: Session = Depends(get_session)):
    # Fetch orders with their items and products
    orders = session.exec(select(Order).order_by(Order.created_at.desc())).all()
    return orders

@app.put("/api/orders/{order_id}/status")
def update_order_status(order_id: int, status: str, session: Session = Depends(get_session)):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = status
    session.add(order)
    session.commit()
    session.refresh(order)
    return order

@app.put("/api/orders/{order_id}")
def update_order(order_id: int, order_data: dict, session: Session = Depends(get_session)):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    allowed_fields = {"user_email", "total_amount", "status", "address", "phone"}
    for key, value in order_data.items():
        if key in allowed_fields:
            setattr(order, key, value)
            
    session.add(order)
    session.commit()
    session.refresh(order)
    return order

@app.delete("/api/orders/{order_id}")
def delete_order(order_id: int, session: Session = Depends(get_session)):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Also delete order items
    statement = select(OrderItem).where(OrderItem.order_id == order_id)
    items = session.exec(statement).all()
    for item in items:
        session.delete(item)
        
    session.delete(order)
    session.commit()
    return {"message": "Order and its items deleted successfully"}

# --- AI Chat ---
class ChatMessage(BaseModel):
    message: str
    history: List[dict] = [] # [{"role": "user", "parts": ["..."]}, ...]

@app.post("/api/chat")
def chat(body: ChatMessage, session: Session = Depends(get_session)):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return {"reply": "Xin lỗi, tôi chưa được cấu hình khóa API (GEMINI_API_KEY missing)."}
    
    try:
        genai.configure(api_key=api_key)
        
        # Build context from database
        products = session.exec(select(Product).limit(10)).all()
        categories = session.exec(select(Category)).all()
        
        context_str = "Bạn là trợ lý ảo của Luongxeom Shop. Chúng tôi bán thiết bị điện.\n"
        context_str += "Danh mục: " + ", ".join([c.name for c in categories]) + "\n"
        context_str += "Một số sản phẩm nổi bật:\n"
        for p in products:
            context_str += f"- {p.name} ({p.price}đ)\n"
            
        model = genai.GenerativeModel('gemini-pro')
        
        # Construct chat session
        chat_session = model.start_chat(history=body.history if body.history else [])
        
        # Send message with system instruction prepended (trick for basic context)
        # Note: Gemini Pro doesn't strictly support system messages in 'history' param easily for REST, 
        # so we prepend context to the immediate prompt or rely on system instruction if using 1.5.
        # For simplicity here, we prepend context to the user message if it's the first message, 
        # or just hope the model infers from the query. 
        # Better approach: System Prompt.
        
        full_prompt = f"System instruction: {context_str}\n\nUser: {body.message}"
        
        response = chat_session.send_message(full_prompt)
        return {"reply": response.text}
        
    except Exception as e:
        print(f"AI Error: {e}")
        return {"reply": "Xin lỗi, tôi đang gặp sự cố kết nối. Vui lòng thử lại sau."}

@app.get("/api/admin/seed-admin")
def force_seed_admin(session: Session = Depends(get_session)):
    import traceback
    try:
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
        
        # Check if already exists in 'users'
        admin = session.exec(select(User).where(User.email == "admin@admin.com")).first()
        if admin:
            return {"message": "Admin already exists", "user": {"email": admin.email, "id": admin.id}}
            
        # Hard seed using SQLModel
        print("FORCING SEED of admin@admin.com")
        new_admin = User(
            email="admin@admin.com",
            full_name="Administrator",
            hashed_password=pwd_context.hash("admin123"),
            is_admin=True
        )
        session.add(new_admin)
        session.commit()
        session.refresh(new_admin)
        
        return {
            "message": "Admin account created successfully",
            "email": "admin@admin.com",
            "password": "admin123",
            "id": new_admin.id
        }
    except Exception as e:
        session.rollback()
        print(f"Seed Error: {e}")
        return {"error": str(e), "traceback": traceback.format_exc()}


@app.get("/api/admin/migrate")
def manual_migrate_api():
    from sqlalchemy import text
    results = {}
    try:
        with engine.connect() as conn:
            # Ensure essential columns
            for table in ["users", "orders"]:
                try:
                    conn.execute(text(f"ALTER TABLE \"{table}\" ADD COLUMN IF NOT EXISTS phone VARCHAR"))
                    conn.commit()
                    results[table] = "Success"
                except Exception as e:
                    results[table] = str(e)
            
            # Add billing_address to users
            try:
                conn.execute(text("ALTER TABLE \"users\" ADD COLUMN IF NOT EXISTS billing_address VARCHAR"))
                conn.commit()
                results["users_billing"] = "Success"
            except Exception as e:
                results["users_billing"] = str(e)
        return results
    except Exception as e:
        return {"error": str(e)}


@app.get("/api/admin/debug-db")
def debug_db(session: Session = Depends(get_session)):
    from sqlalchemy import text
    try:
        # List all tables in public schema
        tables = session.exec(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")).all()
        return {
            "tables": [t[0] for t in tables],
            "database": str(engine.url.database),
            "host": engine.url.host
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/admin/debug-users")
def debug_users(session: Session = Depends(get_session)):
    from sqlalchemy import text
    try:
        # Check 'users' table specifically
        res_users = session.exec(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'")).all()
        
        return {
            "columns": [r[0] for r in res_users],
            "sample": session.exec(text("SELECT * FROM \"users\" LIMIT 5")).all() if res_users else [],
            "message": "Showing data from 'users' table (plural)"
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/admin/db-cleanup")
def db_cleanup(session: Session = Depends(get_session)):
    from sqlalchemy import text
    # List of legacy tables based on migration logic and user feedback
    legacy_tables = [
        "user", "category", "product", "supplier", "order", 
        "orderitem", "orderitems", "siteconfig", "producsts"
    ]
    results = {}
    try:
        with engine.connect() as conn:
            for table in legacy_tables:
                try:
                    # Check if table exists in public schema
                    exists = conn.execute(text(f"SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = '{table}')")).scalar()
                    if exists:
                        # Use CASCADE to handle potential foreign key constraints
                        conn.execute(text(f"DROP TABLE \"{table}\" CASCADE"))
                        conn.commit()
                        results[table] = "Dropped successfully"
                    else:
                        results[table] = "Not found"
                except Exception as e:
                    results[table] = f"Error: {str(e)}"
        return {
            "status": "completed", 
            "message": "Legacy tables processed",
            "results": results,
            "note": "Plural tables (users, products, etc.) were kept as they are active."
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}
