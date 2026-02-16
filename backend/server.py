from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'comedor-torino-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI(title="Comedor Torino API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str

class UserLogin(UserBase):
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class MenuItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    category: str  # parrilla, comidas_caseras, postres, bebidas
    price: float
    image_url: str
    available: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class MenuItemCreate(BaseModel):
    name: str
    description: str
    category: str
    price: float
    image_url: str
    available: bool = True

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    available: Optional[bool] = None

# ============ AUTH HELPERS ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "created_at": created_at
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.email)
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(id=user_id, email=user_data.email, created_at=created_at)
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_data: UserLogin):
    try:
        user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        if not verify_password(user_data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        token = create_token(user["id"], user["email"])

        return TokenResponse(
            access_token=token,
            user=UserResponse(id=user["id"], email=user["email"], created_at=user["created_at"])
        )
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        created_at=current_user["created_at"]
    )

# ============ MENU ROUTES ============

@api_router.get("/menu", response_model=List[MenuItem])
async def get_menu_items(category: Optional[str] = None, available_only: bool = False):
    query = {}
    if category:
        query["category"] = category
    if available_only:
        query["available"] = True
    
    items = await db.menu_items.find(query, {"_id": 0}).to_list(1000)
    return items

@api_router.get("/menu/{item_id}", response_model=MenuItem)
async def get_menu_item(item_id: str):
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item

@api_router.post("/menu", response_model=MenuItem)
async def create_menu_item(item_data: MenuItemCreate, current_user: dict = Depends(get_current_user)):
    item = MenuItem(**item_data.model_dump())
    await db.menu_items.insert_one(item.model_dump())
    return item

@api_router.put("/menu/{item_id}", response_model=MenuItem)
async def update_menu_item(item_id: str, item_data: MenuItemUpdate, current_user: dict = Depends(get_current_user)):
    existing = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Menu item not found")
    
    update_data = {k: v for k, v in item_data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.menu_items.update_one({"id": item_id}, {"$set": update_data})
    
    updated = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return updated

@api_router.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.menu_items.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return {"message": "Menu item deleted successfully"}

@api_router.patch("/menu/{item_id}/toggle-availability", response_model=MenuItem)
async def toggle_availability(item_id: str, current_user: dict = Depends(get_current_user)):
    existing = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Menu item not found")
    
    new_availability = not existing["available"]
    await db.menu_items.update_one(
        {"id": item_id}, 
        {"$set": {"available": new_availability, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    updated = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return updated

# ============ SEED DATA ============

@api_router.post("/seed")
async def seed_data():
    # Check if menu items already exist
    count = await db.menu_items.count_documents({})
    if count > 0:
        return {"message": "Data already seeded", "count": count}
    
    seed_items = [
        {
            "id": str(uuid.uuid4()),
            "name": "Rabas con Papas y Mayonesa",
            "description": "Crujientes rabas de calamar acompañadas de papas fritas caseras y mayonesa casera",
            "category": "parrilla",
            "price": 8500.00,
            "image_url": "https://images.unsplash.com/photo-1647511575332-ee27d2a53182?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjh8MHwxfHNlYXJjaHwxfHxmcmllZCUyMGNhbGFtYXJpJTIwbGVtb24lMjBydXN0aWMlMjBwbGF0ZXxlbnwwfHx8fDE3NzEyNzYzOTN8MA&ixlib=rb-4.1.0&q=85",
            "available": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Costeleta Completa",
            "description": "Jugosa costeleta de cerdo a la parrilla acompañada de huevos fritos y papas fritas",
            "category": "parrilla",
            "price": 9200.00,
            "image_url": "https://images.unsplash.com/photo-1720701247839-9b8433398385?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA4Mzl8MHwxfHNlYXJjaHwxfHxncmlsbGVkJTIwc3RlYWslMjBmcmllcyUyMHJ1c3RpYyUyMHBsYXRlfGVufDB8fHx8MTc3MTI3NjM5OHww&ixlib=rb-4.1.0&q=85",
            "available": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Asado de Tira",
            "description": "Tradicional asado de tira cocido a las brasas, tierno y jugoso",
            "category": "parrilla",
            "price": 11500.00,
            "image_url": "https://images.unsplash.com/photo-1627947063935-55577ec3c2e1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2OTV8MHwxfHNlYXJjaHwxfHxhcmdlbnRpbmlhbiUyMGFzYWRvJTIwZ3JpbGwlMjBtZWF0fGVufDB8fHx8MTc3MTI3NjQwMXww&ixlib=rb-4.1.0&q=85",
            "available": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Milanesa Napolitana",
            "description": "Milanesa de ternera con salsa de tomate, jamón y queso gratinado",
            "category": "comidas_caseras",
            "price": 7800.00,
            "image_url": "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=800",
            "available": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Flan Casero con Dulce de Leche",
            "description": "Flan de huevos casero bañado en dulce de leche y crema",
            "category": "postres",
            "price": 3500.00,
            "image_url": "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800",
            "available": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Gaseosa 500ml",
            "description": "Coca-Cola, Sprite o Fanta",
            "category": "bebidas",
            "price": 1800.00,
            "image_url": "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=800",
            "available": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.menu_items.insert_many(seed_items)
    
    # Create default admin user
    admin_exists = await db.users.find_one({"email": "admin@comedortorino.com"}, {"_id": 0})
    if not admin_exists:
        admin_doc = {
            "id": str(uuid.uuid4()),
            "email": "admin@comedortorino.com",
            "password_hash": hash_password("admin123"),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_doc)
    
    return {"message": "Data seeded successfully", "items_count": len(seed_items)}

# ============ HEALTH CHECK ============

@api_router.get("/")
async def root():
    return {"message": "Comedor Torino API - Más de 60 años de trayectoria"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
