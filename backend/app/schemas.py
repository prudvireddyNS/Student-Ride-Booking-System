from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List, Dict, Any

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class UserBase(BaseModel):
    username: str
    role: str

class UserCreate(UserBase):
    password: Optional[str] = None
    email: Optional[str] = None

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[int] = None

class User(UserBase):
    id: int
    is_active: int
    email: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class UserInDB(User):
    hashed_password: str

class BookingBase(BaseModel):
    destination: str
    # pickup_location: Optional[str] = "Campus"
    pickup_latitude: float
    pickup_longitude: float

class BookingCreate(BookingBase):
    student_id: int

class BookingUpdate(BaseModel):
    driver_id: Optional[int] = None
    status: Optional[str] = None
    rating: Optional[int] = None
    feedback: Optional[str] = None
    estimated_arrival: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class Booking(BookingBase):
    id: int
    student_id: int
    driver_id: Optional[int] = None
    base_fare: float
    distance_fare: float
    surge_multiplier: float
    total_fare: float
    status: str
    rating: Optional[int] = None
    feedback: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    estimated_arrival: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class BookingDetail(Booking):
    student: Optional[User] = None
    driver: Optional[User] = None

class FareEstimate(BaseModel):
    base_fare: float
    distance_fare: float
    surge_multiplier: float
    total_fare: float

class DriverLocation(BaseModel):
    driver_id: int
    latitude: float
    longitude: float
    last_updated: datetime
    
    class Config:
        from_attributes = True

class DriverLocationUpdate(BaseModel):
    latitude: float
    longitude: float

class Notification(BaseModel):
    id: int
    user_id: int
    message: str
    is_read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class NotificationCreate(BaseModel):
    user_id: int
    message: str

class DashboardStats(BaseModel):
    total_requests: int
    online_drivers: int
    active_surge_multiplier: float
    recent_bookings: List[Booking]
    bookings_by_status: Dict[str, int]
    revenue_today: float
    revenue_week: float
    top_destinations: List[Dict[str, Any]]