import sys
import os
from sqlmodel import Session, select

# Add current directory to path
sys.path.append(os.getcwd())

# Load env vars
from dotenv import load_dotenv
load_dotenv('.env.local')

from api.database import engine, create_db_and_tables
from api.models import Category, Product, News, Supplier

def seed():
    print("Initializing database...")
    create_db_and_tables()
    
    with Session(engine) as session:
        # Check if data exists
        if session.exec(select(Category)).first():
            print("Database already seeded.")
            return

        print("Seeding Categories...")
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
        
        # Refresh to get IDs
        cats = {c.slug: c.id for c in session.exec(select(Category)).all()}

        print("Seeding Products...")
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
            ),
            Product(
                name="Ổ cắm âm sàn cao cấp", 
                slug="o-cam-am-san-cao-cap", 
                description="Thiết kế sang trọng, an toàn, chống bụi nước.", 
                price=450000, 
                image_url="https://images.unsplash.com/photo-1621905252507-b35222bcad3d?q=80&w=800", 
                category_id=cats["o-cam-cong-tac"], 
                is_featured=True, 
                stock=150
            ),
             Product(
                name="Đèn chùm trang trí hiện đại", 
                slug="den-chum-hien-dai", 
                description="Phong cách Châu Âu, pha lê cao cấp.", 
                price=3500000, 
                image_url="https://images.unsplash.com/photo-1542718610-a1d656d1884c?q=80&w=800", 
                category_id=cats["den-chieu-sang"], 
                is_featured=True, 
                stock=10
            ),
        ]
        for p in products:
            session.add(p)

        print("Seeding News...")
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
            
        print("Seeding Suppliers...")
        suppliers = [
            Supplier(name="Panasonic", logo_url="https://upload.wikimedia.org/wikipedia/commons/b/b5/Panasonic_logo.svg"),
            Supplier(name="Schneider", logo_url="https://upload.wikimedia.org/wikipedia/commons/9/95/Schneider_Electric_2007.svg"),
            Supplier(name="Philips", logo_url="https://upload.wikimedia.org/wikipedia/commons/5/5a/Philips_logo.svg"),
            Supplier(name="Mitsubishi", logo_url="https://upload.wikimedia.org/wikipedia/commons/b/b3/Mitsubishi_logo.svg"),
        ]
        for s in suppliers:
             session.add(s)

        session.commit()
        print("Seeding completed successfully!")

if __name__ == "__main__":
    try:
        seed()
    except Exception as e:
        with open('seed_log.txt', 'w', encoding='utf-8') as f:
             f.write("--- SEED ERROR ---\n")
             f.write(str(e) + "\n")
             import traceback
             traceback.print_exc(file=f)
        print("Seeding failed. Check seed_log.txt")
        sys.exit(1)
