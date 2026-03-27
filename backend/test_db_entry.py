import os
import sys
from dotenv import load_dotenv
import sqlalchemy

load_dotenv(override=True)
url = os.getenv("DATABASE_URL")

def create_test_record():
    print(f"Connecting to: {url.replace('poornA%40098', '***')}")
    try:
        engine = sqlalchemy.create_engine(url)
        with engine.connect() as conn:
            # Delete any existing test data first
            conn.execute(sqlalchemy.text("DELETE FROM applications WHERE user_id = 'test-check'"))
            
            # Insert a clean test record
            query = sqlalchemy.text("""
                INSERT INTO applications (id, user_id, company, position, status, location, notes) 
                VALUES ('test-uuid-123', 'test-check', 'Google', 'Software Engineer', 'Applied', 'Mountain View', 'MySQL Connection Verified!')
            """)
            conn.execute(query)
            conn.commit()
            print("\n✅ New test record inserted successfully!")
            
            # Verify it's there
            res = conn.execute(sqlalchemy.text("SELECT * FROM applications WHERE user_id = 'test-check'")).fetchone()
            print(f"🔍 Found record in DB: {res.company} - {res.position}")
            
    except Exception as e:
        print(f"\n❌ Error: {e}")

if __name__ == "__main__":
    create_test_record()
