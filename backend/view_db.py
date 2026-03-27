import os
import sys
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

# Load environment variables
load_dotenv(override=True)
DATABASE_URL = os.getenv("DATABASE_URL")

def view_database():
    if not DATABASE_URL:
        print("Error: DATABASE_URL not found in .env")
        return

    try:
        engine = create_engine(DATABASE_URL)
        with engine.connect() as connection:
            tables = ["applications", "user_profiles", "ai_analyses"]
            
            print("="*60)
            print("📊 JOB TRACKER DATABASE SNAPSHOT")
            print("="*60)
            
            for table in tables:
                print(f"\n📂 TABLE: {table.upper()}")
                print("-" * 30)
                try:
                    result = connection.execute(text(f"SELECT * FROM {table} LIMIT 10"))
                    columns = result.keys()
                    rows = result.fetchall()
                    
                    if not rows:
                        print("  (Empty)")
                    else:
                        # Simple formatted print
                        for row in rows:
                            row_dict = dict(zip(columns, row))
                            print(row_dict)
                except Exception as e:
                    print(f"  Error reading {table}: {e}")
            
            print("\n" + "="*60)

    except Exception as e:
        print(f"Connection Error: {e}")

if __name__ == "__main__":
    view_database()
