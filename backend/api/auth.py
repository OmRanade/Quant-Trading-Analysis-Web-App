from fastapi import APIRouter, HTTPException
from core.database import users_col
from core.security import hash_password, verify_password, create_token
from api.schemas import SignupRequest, LoginRequest

router = APIRouter(prefix="/auth")

@router.post("/signup")
def signup(data: SignupRequest):
    if users_col.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="User exists")
    users_col.insert_one({
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password)
    })
    return {"message": "Signup successful"}

@router.post("/login")
def login(data: LoginRequest):
    user = users_col.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"token": create_token(data.email)}
