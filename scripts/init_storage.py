import os
import sys
from sqlalchemy import text, create_engine

# Get DB URL from .env.local manually since it's not in environment
db_url = None
try:
    with open('.env.local', 'r', encoding='utf-8') as f:
        for line in f:
            if line.startswith('DATABASE_URL='):
                db_url = line.split('=', 1)[1].strip().strip('"')
                break
except Exception as e:
    print(f"Error reading .env.local: {e}")

if not db_url:
    print("DATABASE_URL not found in .env.local")
    sys.exit(1)

engine = create_engine(db_url)

sql_commands = [
    # 1. Create the bucket
    "INSERT INTO storage.buckets (id, name, public) VALUES ('images', 'images', true) ON CONFLICT (id) DO NOTHING;",
    
    # 2. Enable RLS (Should be on by default, but let's ensure it)
    "ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;",
    
    # 3. Create policies for public access (This might fail if policies already exist, but using ON CONFLICT logic is hard for policies)
    # We'll use a DO block to safely create policies
    """
    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access' AND tablename = 'objects' AND schemaname = 'storage') THEN
            CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'images');
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Upload' AND tablename = 'objects' AND schemaname = 'storage') THEN
            CREATE POLICY "Public Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'images');
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Update' AND tablename = 'objects' AND schemaname = 'storage') THEN
            CREATE POLICY "Public Update" ON storage.objects FOR UPDATE USING (bucket_id = 'images');
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Delete' AND tablename = 'objects' AND schemaname = 'storage') THEN
            CREATE POLICY "Public Delete" ON storage.objects FOR DELETE USING (bucket_id = 'images');
        END IF;
    END
    $$;
    """
]

print(f"Attempting to initialize 'images' bucket for {db_url.split('@')[-1]}...")

try:
    with engine.connect() as conn:
        for cmd in sql_commands:
            try:
                conn.execute(text(cmd))
                conn.commit()
                print(f"Executed: {cmd[:50]}...")
            except Exception as e:
                print(f"Command failed (might be expected): {e}")
        print("\nStorage initialization attempt finished.")
except Exception as e:
    print(f"Connection failed: {e}")
