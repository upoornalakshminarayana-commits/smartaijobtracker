import os
from fastapi import Request, HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import firebase_admin
from firebase_admin import auth

security = HTTPBearer()

def get_current_user_id(credentials: HTTPAuthorizationCredentials = Security(security)) -> str:
    """
    Validates the Firebase Auth token and returns the user's UID.
    If Firebase is not initialized (e.g., local dev without credentials),
    it will attempt to extract the UID directly, though validation will fail.
    """
    token = credentials.credentials
    try:
        # Verify token using Firebase Admin
        decoded_token = auth.verify_id_token(token)
        return decoded_token['uid']
    except Exception as e:
        # If running locally without strict validation, we might extract UID manually for dev purposes
        # But in production, we should strictly rely on verify_id_token
        raise HTTPException(status_code=401, detail=f"Invalid authentication credentials: {e}")
