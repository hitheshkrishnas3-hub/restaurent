"""
Pydantic models for MongoDB documents and API request/response schemas.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ─────────────────────────────────────────────
#  Menu Item
# ─────────────────────────────────────────────

class MenuItemOut(BaseModel):
    id: str
    name: str
    description: str
    price: float
    category: str
    tags: list[str] = []
    image: str
    signature: bool = False
    calories: Optional[int] = None
    allergens: list[str] = []


# ─────────────────────────────────────────────
#  Table Spot
# ─────────────────────────────────────────────

class TableSpotOut(BaseModel):
    id: str
    name: str
    capacity: int
    location: str
    x: float
    y: float
    description: str


# ─────────────────────────────────────────────
#  Booking
# ─────────────────────────────────────────────

class BookingCreate(BaseModel):
    tableId: str
    tableName: str
    guestName: str
    guestEmail: str
    guestPhone: str
    date: str            # "YYYY-MM-DD"
    time: str            # "HH:MM"
    guestsCount: int
    notes: Optional[str] = ""


class BookingOut(BaseModel):
    id: str
    tableId: str
    tableName: str
    guestName: str
    guestEmail: str
    guestPhone: str
    date: str
    time: str
    guestsCount: int
    notes: Optional[str] = ""
    createdAt: str


# ─────────────────────────────────────────────
#  Review
# ─────────────────────────────────────────────

class ReviewCreate(BaseModel):
    guestName: str
    rating: int = Field(..., ge=1, le=5)
    comment: str
    date: str


class ReviewOut(BaseModel):
    id: str
    guestName: str
    rating: int
    comment: str
    date: str

# ─────────────────────────────────────────────
#  User & Auth
# ─────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: str = "customer"


class UserOut(BaseModel):
    id: str
    username: str
    email: str
    role: str


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str

# ─────────────────────────────────────────────
#  Settings
# ─────────────────────────────────────────────

class AppSettings(BaseModel):
    id: str = "settings"
    heroImageUrl: str


# ─────────────────────────────────────────────
#  Food Order
# ─────────────────────────────────────────────

class OrderItem(BaseModel):
    menuItemId: str
    name: str
    price: float
    quantity: int

class OrderCreate(BaseModel):
    items: list[OrderItem]
    type: str  # "delivery", "pickup", "dining"
    customerName: str
    customerEmail: str
    customerPhone: str
    address: Optional[str] = None
    tableId: Optional[str] = None
    deliveryLat: Optional[float] = None
    deliveryLng: Optional[float] = None
    deliveryDistance: Optional[float] = None
    deliveryFee: Optional[float] = None

class OrderOut(BaseModel):
    id: str
    items: list[OrderItem]
    type: str
    customerName: str
    customerEmail: str
    customerPhone: str
    address: Optional[str] = None
    tableId: Optional[str] = None
    deliveryLat: Optional[float] = None
    deliveryLng: Optional[float] = None
    deliveryDistance: Optional[float] = None
    deliveryFee: Optional[float] = None
    status: str
    totalPrice: float
    createdAt: str

class OrderStatusUpdate(BaseModel):
    status: str


