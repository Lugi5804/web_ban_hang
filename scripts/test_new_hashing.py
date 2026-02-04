from passlib.context import CryptContext
import traceback

print("--- Hashing Test (pbkdf2_sha256) ---")
try:
    pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
    pw = "test123"
    print(f"Hashing '{pw}'...")
    h = pwd_context.hash(pw)
    print(f"Success: {h}")
    print(f"Verification: {pwd_context.verify(pw, h)}")
except Exception as e:
    print(f"Error: {e}")
    traceback.print_exc()
