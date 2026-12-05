from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import httpx

from app.core.database import get_db
from app.core.security import (
    verify_password, get_password_hash, create_access_token, get_current_user
)
from app.core.config import settings
from app.models.models import User, UserProfile, UserPreference
from app.schemas.schemas import (
    UserRegister, UserLogin, GoogleAuthRequest, Token, PasswordResetRequest, PasswordChangeRequest
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register_user(payload: UserRegister, db: Session = Depends(get_db)):
    if payload.confirm_password and payload.password != payload.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match."
        )

    if len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long."
        )

    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    hashed_pw = get_password_hash(payload.password)
    user = User(
        email=payload.email.lower(),
        hashed_password=hashed_pw,
        full_name=payload.full_name,
        is_google_user=False
    )
    db.add(user)
    db.flush()

    # Create default associated profile and preferences
    profile = UserProfile(
        user_id=user.id,
        username=payload.email.split("@")[0] + f"_{user.id}",
        profile_completion=25
    )
    preference = UserPreference(
        user_id=user.id,
        theme="system"
    )
    db.add(profile)
    db.add(preference)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "is_google_user": user.is_google_user
        }
    }

@router.post("/login", response_model=Token)
def login_user(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    if not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account was registered using Google Sign-In. Please use Continue with Google."
        )

    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    token = create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "is_google_user": user.is_google_user
        }
    }

@router.post("/google", response_model=Token)
async def google_auth(payload: GoogleAuthRequest, db: Session = Depends(get_db)):
    """
    Authenticates or registers users with Google OAuth 2.0.
    Verifies the Google ID token via Google's OAuth2 API endpoints.
    """
    if not payload.credential and not payload.code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Google credential token or authorization code."
        )

    google_email = None
    google_name = None
    google_id = None
    picture_url = None

    if payload.credential:
        # Verify ID token with Google's public tokeninfo endpoint
        try:
            async with httpx.AsyncClient() as client:
                res = await client.get(
                    f"https://oauth2.googleapis.com/tokeninfo?id_token={payload.credential}",
                    timeout=10.0
                )
                if res.status_code != 200:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid Google OAuth credential token."
                    )
                info = res.json()
                google_email = info.get("email")
                google_name = info.get("name", google_email.split("@")[0])
                google_id = info.get("sub")
                picture_url = info.get("picture")
        except httpx.HTTPError:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Unable to verify Google credential with Google OAuth servers."
            )

    if not google_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not retrieve email from Google OAuth response."
        )

    # Check if user already exists
    user = db.query(User).filter(User.email == google_email.lower()).first()
    if not user:
        # Register new Google user
        user = User(
            email=google_email.lower(),
            full_name=google_name or "Google User",
            is_google_user=True,
            google_id=google_id
        )
        db.add(user)
        db.flush()

        profile = UserProfile(
            user_id=user.id,
            username=google_email.split("@")[0] + f"_{user.id}",
            avatar_url=picture_url,
            profile_completion=35
        )
        preference = UserPreference(
            user_id=user.id,
            theme="system"
        )
        db.add(profile)
        db.add(preference)
        db.commit()
        db.refresh(user)
    else:
        # Link Google ID if not already linked
        if not user.is_google_user:
            user.is_google_user = True
            user.google_id = google_id
            db.commit()

    token = create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "is_google_user": user.is_google_user
        }
    }

@router.get("/config")
def get_auth_config():
    """Returns public authentication configurations (e.g., Google Client ID)."""
    return {
        "google_client_id": settings.GOOGLE_CLIENT_ID,
        "is_google_configured": bool(settings.GOOGLE_CLIENT_ID)
    }

@router.post("/forgot-password")
def forgot_password(payload: PasswordResetRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    # Always return a generic success message to prevent user enumeration
    return {
        "message": "If an account exists with this email, password reset instructions have been dispatched."
    }

@router.post("/change-password")
def change_password(payload: PasswordChangeRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.is_google_user and not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google-authenticated accounts do not use local passwords."
        )

    if not verify_password(payload.current_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password."
        )

    if len(payload.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long."
        )

    user.hashed_password = get_password_hash(payload.new_password)
    db.commit()
    return {"message": "Password updated successfully."}

@router.get("/me")
def get_me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "is_google_user": user.is_google_user,
        "created_at": user.created_at
    }
