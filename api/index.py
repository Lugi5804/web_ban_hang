from fastapi import FastAPI, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Optional
import uvicorn
import sys
import os

# Fix import paths for Vercel vs Local
try:
    from .database import get_session, create_db_and_tables, engine
    from .models import Product, News, Category, SiteConfig, Supplier, User
except ImportError:
    # If Vercel runs this as top-level script, try absolute imports or different path
    try:
        from api.database import get_session, create_db_and_tables, engine
        from api.models import Product, News, Category, SiteConfig, Supplier, User
    except ImportError:
        # Last resort for direct execution inside api folder
        sys.path.append(os.path.dirname(os.path.abspath(__file__)))
        from database import get_session, create_db_and_tables, engine
        from models import Product, News, Category, SiteConfig, Supplier, User

app = FastAPI()

@app.on_event("startup")
def on_startup():
    try:
        create_db_and_tables()
    except Exception as e:
        print(f"Startup Error: {e}")
        # preventing app crash so we can see the error in /api/seed
        pass

@app.get("/api")
def root_api():
    return {"message": "Luongxeom Shop API is running"}

@app.get("/api/debug")
def debug_env():
    import os
    # Check if we fell back to SQLite despite having a POSTGRES_URL
    is_fallback = "sqlite" in engine.name and "POSTGRES_URL" in os.environ
    
    return {
        "vercel_env": os.environ.get("VERCEL"),
        "has_postgres_url": "POSTGRES_URL" in os.environ,
        "active_db_type": engine.name,
        "is_fallback_mode": is_fallback,
        "connection_hint": "If is_fallback_mode is true, your POSTGRES_URL has a syntax error (check special chars in password)."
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

# --- Suppliers ---
@app.get("/api/suppliers", response_model=List[Supplier])
def get_suppliers(session: Session = Depends(get_session)):
    return session.exec(select(Supplier)).all()

# Health check
@app.get("/api/health")
def health_check():
    return {"status": "ok"}
