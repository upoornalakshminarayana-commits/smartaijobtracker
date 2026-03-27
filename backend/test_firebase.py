import os
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, auth

load_dotenv()

cred_path = os.getenv('FIREBASE_CREDENTIALS_PATH')
print(f"Credentials path from .env: {cred_path}")

try:
    if cred_path and os.path.exists(cred_path):
        # Prevent "ValueError: The default Firebase app already exists" if we run this multiple times in the same process
        if not firebase_admin._apps:
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
            print("Firebase Admin initialized successfully.")
        else:
            print("Firebase Admin already initialized.")
        
        # Try to list users to actually test the connection
        page = auth.list_users(max_results=1)
        users = list(page.users)
        print(f"Successfully connected to Firebase! Found {len(users)} user(s) in the first page.")
    else:
        print(f"Credentials file not found at: {cred_path}")
except Exception as e:
    print(f"Firebase connection failed: {e}")
