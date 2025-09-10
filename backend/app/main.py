from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException, status, Security, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc
from typing import List, Dict, Optional
import json
import asyncio
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi.encoders import jsonable_encoder
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging

from . import models, schemas, core
from .database import engine, get_db, SessionLocal

# Security configuration
SECRET_KEY = "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student Ride Booking System")

# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Authentication functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def authenticate_user(db: Session, username: str, password: str):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user or not user.hashed_password:
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username)
    except JWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.username == token_data.username).first()
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: schemas.User = Depends(get_current_user)):
    if current_user.is_active == 0:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

# Notification helper functions
async def create_notification(db: Session, user_id: int, message: str):
    """Create a notification for a user"""
    notification = models.Notification(
        user_id=user_id,
        message=message
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    # Send via WebSocket if user is online
    await manager.send_to_user(user_id, {
        "type": "notification",
        "notification": jsonable_encoder(notification)
    })
    
    return notification

async def send_email_notification(to_email: str, subject: str, body: str):
    """Send email notification (placeholder - configure with actual SMTP settings)"""
    # In production, configure with actual SMTP settings
    logger.info(f"Email notification sent to {to_email}: {subject}")
    pass

# WebSocket connections manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, Dict[int, WebSocket]] = {
            "student": {},
            "driver": {},
            "admin": {}
        }
        self.user_status: Dict[int, bool] = {}

    async def connect(self, websocket: WebSocket, client_type: str, client_id: int):
        await websocket.accept()
        self.active_connections[client_type][client_id] = websocket
        self.user_status[client_id] = True
        
        if client_type == "driver":
            await self.broadcast_to_admins({
                "type": "driver_status_update",
                "driver_id": client_id,
                "status": "online"
            })

    async def disconnect(self, client_type: str, client_id: int):
        if client_type == "driver":
            await self.broadcast_to_admins({
                "type": "driver_status_update",
                "driver_id": client_id,
                "status": "offline"
            })

        self.active_connections[client_type].pop(client_id, None)
        self.user_status[client_id] = False

    async def broadcast_to_drivers(self, message: dict):
        for ws in self.active_connections["driver"].values():
            try:
                await ws.send_json(message)
            except Exception:
                pass

    async def send_to_student(self, student_id: int, message: dict):
        if student_id in self.active_connections["student"]:
            try:
                await self.active_connections["student"][student_id].send_json(message)
            except Exception:
                pass

    async def send_to_driver(self, driver_id: int, message: dict):
        if driver_id in self.active_connections["driver"]:
            try:
                await self.active_connections["driver"][driver_id].send_json(message)
            except Exception:
                pass

    async def send_to_user(self, user_id: int, message: dict):
        """Send message to user regardless of type"""
        for client_type in ["student", "driver", "admin"]:
            if user_id in self.active_connections[client_type]:
                try:
                    await self.active_connections[client_type][user_id].send_json(message)
                    break
                except Exception:
                    pass

    async def broadcast_to_admins(self, message: dict):
        for ws in self.active_connections["admin"].values():
            try:
                await ws.send_json(message)
            except Exception:
                pass
                
    def is_user_online(self, user_id: int) -> bool:
        return self.user_status.get(user_id, False)
        
    def get_online_drivers_count(self) -> int:
        return sum(1 for user_id, status in self.user_status.items() 
                  if status and user_id in self.active_connections["driver"])

manager = ConnectionManager()

# Authentication endpoints
@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# User endpoints
@app.post("/users/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.username == user.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    user_data = user.dict()
    
    if user.password:
        hashed_password = get_password_hash(user.password)
        user_data["hashed_password"] = hashed_password
    
    if "password" in user_data:
        user_data.pop("password")
    
    db_user = models.User(**user_data, is_active=1)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/users/{user_id}", response_model=schemas.User)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.get("/users/me/", response_model=schemas.User)
async def read_users_me(current_user: schemas.User = Depends(get_current_active_user)):
    return current_user

@app.put("/users/{user_id}", response_model=schemas.User)
async def update_user(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_active_user)):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this user")
    
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = user_update.dict(exclude_unset=True)
    
    if "password" in update_data:
        update_data["hashed_password"] = get_password_hash(update_data["password"])
        del update_data["password"]
    
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

@app.put("/users/me/status", response_model=schemas.User)
async def update_my_status(
    status_update: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user) # Uses the non-blocking dependency
):
    """
    Allows a user (specifically a driver) to toggle their own online/offline status
    without being blocked by the is_active check.
    """
    if status_update.is_active is not None:
        current_user.is_active = status_update.is_active
        db.commit()
        db.refresh(current_user)
    return current_user

@app.get("/users/drivers/", response_model=List[schemas.User])
def get_available_drivers(db: Session = Depends(get_db)):
    return db.query(models.User).filter(
        models.User.role == "driver",
        models.User.is_active == 1
    ).all()

# NEW: Password change endpoint
@app.put("/users/{user_id}/password")
async def change_password(
    user_id: int, 
    old_password: str, 
    new_password: str, 
    db: Session = Depends(get_db), 
    current_user: schemas.User = Depends(get_current_active_user)
):
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to change this password")
    
    if not verify_password(old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    db_user.hashed_password = get_password_hash(new_password)
    db.commit()
    
    return {"message": "Password updated successfully"}

# Booking endpoints
@app.post("/bookings/estimate/")
def estimate_fare(booking: schemas.BookingCreate, db: Session = Depends(get_db)):
    if not core.is_valid_destination(booking.destination):
        raise HTTPException(status_code=400, detail="Invalid destination")
    
    active_requests = db.query(models.Booking).filter(
        models.Booking.status == "REQUESTED"
    ).count()
    
    online_drivers = db.query(models.User).filter(
        models.User.role == "driver",
        models.User.is_active == 1
    ).count()
    
    base_fare, distance_fare, surge_multiplier, total_fare = core.calculate_fare(
        pickup_coords=(booking.pickup_latitude, booking.pickup_longitude),
        destination=booking.destination,
        active_requests=active_requests,
        online_drivers=online_drivers
    )
    
    return schemas.FareEstimate(
        base_fare=base_fare,
        distance_fare=distance_fare,
        surge_multiplier=surge_multiplier,
        total_fare=total_fare
    )

@app.post("/bookings/", response_model=schemas.Booking)
async def create_booking(booking: schemas.BookingCreate, db: Session = Depends(get_db), background_tasks: BackgroundTasks = None):
    # Check if student already has an active booking
    existing_booking = db.query(models.Booking).filter(
        models.Booking.student_id == booking.student_id,
        models.Booking.status.in_(["REQUESTED", "ASSIGNED", "ARRIVING", "PICKED_UP"])
    ).first()
    
    if existing_booking:
        raise HTTPException(status_code=400, detail="Student already has an active booking")
    
    active_requests = db.query(models.Booking).filter(models.Booking.status == "REQUESTED").count()
    online_drivers = db.query(models.User).filter(models.User.role == "driver", models.User.is_active == 1).count()

    base_fare, distance_fare, surge_multiplier, total_fare = core.calculate_fare(
        pickup_coords=(booking.pickup_latitude, booking.pickup_longitude),
        destination=booking.destination,
        active_requests=active_requests,
        online_drivers=online_drivers
    )
    
    db_booking = models.Booking(
        student_id=booking.student_id,
        destination=booking.destination,
        pickup_latitude=booking.pickup_latitude,
        pickup_longitude=booking.pickup_longitude,
        base_fare=base_fare,
        distance_fare=distance_fare,
        surge_multiplier=surge_multiplier,
        total_fare=total_fare,
        status="REQUESTED"
    )
    
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    
    # Create notification for student
    await create_notification(db, booking.student_id, f"Booking #{db_booking.id} created successfully")
    
    # Notify drivers
    await manager.broadcast_to_drivers({
        "type": "new_booking",
        "booking": jsonable_encoder(db_booking)
    })
    
    return db_booking

@app.get("/bookings/requested/", response_model=List[schemas.Booking])
def get_requested_bookings(db: Session = Depends(get_db)):
    return db.query(models.Booking).filter(models.Booking.status == "REQUESTED").all()

@app.get("/bookings/active/{user_id}", response_model=Optional[schemas.Booking])
def get_active_booking_by_user(user_id: int, db: Session = Depends(get_db)):
    active_booking = db.query(models.Booking).filter(
        models.Booking.student_id == user_id,
        models.Booking.status.in_(["REQUESTED", "ASSIGNED", "ARRIVING", "PICKED_UP"])
    ).first()
    
    return active_booking

@app.get("/bookings/driver/{driver_id}/active", response_model=Optional[schemas.Booking])
def get_active_booking_by_driver(driver_id: int, db: Session = Depends(get_db)):
    active_booking = db.query(models.Booking).filter(
        models.Booking.driver_id == driver_id,
        models.Booking.status.in_(["ASSIGNED", "ARRIVING", "PICKED_UP"])
    ).first()
    
    return active_booking

# NEW: Booking History Endpoints
@app.get("/bookings/student/{student_id}/history", response_model=List[schemas.BookingDetail])
def get_student_booking_history(
    student_id: int, 
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    # Check authorization
    if current_user.id != student_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view this history")
    
    query = db.query(models.Booking).filter(models.Booking.student_id == student_id)
    
    if status:
        query = query.filter(models.Booking.status == status)
    
    bookings = query.order_by(desc(models.Booking.created_at)).offset(skip).limit(limit).all()
    
    return bookings

@app.get("/bookings/driver/{driver_id}/history", response_model=List[schemas.BookingDetail])
def get_driver_booking_history(
    driver_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    # Check authorization
    if current_user.id != driver_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view this history")
    
    query = db.query(models.Booking).filter(models.Booking.driver_id == driver_id)
    
    if status:
        query = query.filter(models.Booking.status == status)
    
    bookings = query.order_by(desc(models.Booking.created_at)).offset(skip).limit(limit).all()
    
    # Include driver and student details
    result = []
    for booking in bookings:
        booking_dict = jsonable_encoder(booking)
        if booking.driver_id:
            driver = db.query(models.User).filter(models.User.id == booking.driver_id).first()
            booking_dict['driver'] = jsonable_encoder(driver) if driver else None
        student = db.query(models.User).filter(models.User.id == booking.student_id).first()
        booking_dict['student'] = jsonable_encoder(student) if student else None
        result.append(booking_dict)
    
    return result

@app.get("/bookings/history", response_model=List[schemas.BookingDetail])
def get_all_booking_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    status: Optional[str] = None,
    student_id: Optional[int] = None,
    driver_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    # Admin only endpoint
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    query = db.query(models.Booking)
    
    if status:
        query = query.filter(models.Booking.status == status)
    if student_id:
        query = query.filter(models.Booking.student_id == student_id)
    if driver_id:
        query = query.filter(models.Booking.driver_id == driver_id)
    
    bookings = query.order_by(desc(models.Booking.created_at)).offset(skip).limit(limit).all()
    
    # Include driver and student details
    result = []
    for booking in bookings:
        booking_dict = jsonable_encoder(booking)
        if booking.driver_id:
            driver = db.query(models.User).filter(models.User.id == booking.driver_id).first()
            booking_dict['driver'] = jsonable_encoder(driver) if driver else None
        student = db.query(models.User).filter(models.User.id == booking.student_id).first()
        booking_dict['student'] = jsonable_encoder(student) if student else None
        result.append(booking_dict)
    
    return result

@app.put("/bookings/{booking_id}/accept", response_model=schemas.Booking)
async def accept_booking(booking_id: int, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_active_user)):
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can accept bookings")

    # Check if driver already has an active booking
    existing_booking = db.query(models.Booking).filter(
        models.Booking.driver_id == current_user.id,
        models.Booking.status.in_(["ASSIGNED", "ARRIVING", "PICKED_UP"])
    ).first()
    
    if existing_booking:
        raise HTTPException(status_code=400, detail="Driver already has an active booking")

    db_booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Added Authorization check
    # if current_user.role != "admin" and current_user.id != db_booking.driver_id:
    #     raise HTTPException(status_code=403, detail="Not authorized to update this booking")

    if db_booking.status != "REQUESTED":
        raise HTTPException(status_code=400, detail="Booking is not available for acceptance")

    db_booking.driver_id = current_user.id
    db_booking.status = "ASSIGNED"
    
    # Calculate ETA
    distance = core.get_distance(db_booking.destination)
    eta_minutes = core.calculate_eta(distance)
    db_booking.estimated_arrival = datetime.utcnow() + timedelta(minutes=eta_minutes)
    
    db.commit()
    db.refresh(db_booking)

    # Create notifications
    await create_notification(db, db_booking.student_id, f"Driver {current_user.username} accepted your booking")
    await create_notification(db, current_user.id, f"You accepted booking #{booking_id}")

    # Notify the student
    await manager.send_to_student(
        db_booking.student_id,
        {
            "type": "booking_update",
            "booking": jsonable_encoder(db_booking)
        }
    )

    return db_booking

# @app.put("/bookings/{booking_id}/status", response_model=schemas.Booking)
# async def update_booking_status(
#     booking_id: int, 
#     status_update: dict,
#     db: Session = Depends(get_db), 
#     current_user: schemas.User = Depends(get_current_active_user)
# ):
#     db_booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
#     if not db_booking:
#         raise HTTPException(status_code=404, detail="Booking not found")
    
#     new_status = status_update.get("status")
#     if not new_status:
#         raise HTTPException(status_code=400, detail="Status is required")
    
#     # Authorization check
#     if current_user.role not in ["driver", "admin"] and db_booking.driver_id != current_user.id:
#         raise HTTPException(status_code=403, detail="Not authorized to update this booking")
    
#     if not core.is_valid_status_transition(db_booking.status, new_status):
#         print(db_booking.status, new_status)
#         raise HTTPException(status_code=400, detail="Invalid status transition")
    
#     old_status = db_booking.status
#     db_booking.status = new_status
#     db_booking.updated_at = datetime.utcnow()
    
#     if new_status == "COMPLETED":
#         db_booking.completed_at = datetime.utcnow()
    
#     db.commit()
#     db.refresh(db_booking)
    
#     # Create notifications
#     status_messages = {
#         "ARRIVING": "Your driver is on the way",
#         "PICKED_UP": "You have been picked up",
#         "COMPLETED": "Your ride has been completed",
#         "CANCELLED": "Your booking has been cancelled"
#     }
    
#     if new_status in status_messages:
#         await create_notification(db, db_booking.student_id, status_messages[new_status])
    
#     # Notify student
#     await manager.send_to_student(
#         db_booking.student_id,
#         {
#             "type": "booking_update",
#             "booking": jsonable_encoder(db_booking)
#         }
#     )
    
#     return db_booking

@app.put("/bookings/{booking_id}", response_model=schemas.Booking)
async def update_booking(booking_id: int, booking_update: schemas.BookingUpdate, db: Session = Depends(get_db)): 
    db_booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if booking_update.status and not core.is_valid_status_transition(db_booking.status, booking_update.status):
        raise HTTPException(status_code=400, detail="Invalid status transition")
    
    for key, value in booking_update.dict(exclude_unset=True).items():
        setattr(db_booking, key, value)
    
    db_booking.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_booking)
    
    # Notify student
    await manager.send_to_student(
        db_booking.student_id,
        {
            "type": "booking_update",
            "booking": jsonable_encoder(db_booking)
        }
    )
    
    return db_booking

# NEW: Rating System Endpoints
@app.put("/bookings/{booking_id}/rating")
async def rate_booking(
    booking_id: int,
    rating: int,
    feedback: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    if rating < 1 or rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    db_booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Only student who booked the ride can rate
    if current_user.id != db_booking.student_id:
        raise HTTPException(status_code=403, detail="Only the student who booked can rate this ride")
    
    if db_booking.status != "COMPLETED":
        raise HTTPException(status_code=400, detail="Can only rate completed rides")
    
    if db_booking.rating is not None:
        raise HTTPException(status_code=400, detail="This ride has already been rated")
    
    db_booking.rating = rating
    if feedback:
        db_booking.feedback = feedback
    
    db.commit()
    db.refresh(db_booking)
    
    # Notify driver about the rating
    if db_booking.driver_id:
        await create_notification(
            db, 
            db_booking.driver_id, 
            f"You received a {rating}-star rating for booking #{booking_id}"
        )
    
    return {"message": "Rating submitted successfully", "rating": rating}

@app.get("/bookings/{booking_id}/rating")
def get_booking_rating(booking_id: int, db: Session = Depends(get_db)):
    db_booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not db_booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return {
        "booking_id": booking_id,
        "rating": db_booking.rating,
        "feedback": db_booking.feedback
    }

# NEW: Driver Analytics and Earnings
@app.get("/drivers/{driver_id}/earnings")
def get_driver_earnings(
    driver_id: int,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(get_current_active_user)
):
    # Check authorization
    if current_user.id != driver_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view these earnings")
    
    # Default to current month if no dates provided
    if not start_date:
        start_date = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    if not end_date:
        end_date = datetime.now()
    
    # Get completed bookings for the driver in date range
    bookings = db.query(models.Booking).filter(
        models.Booking.driver_id == driver_id,
        models.Booking.status == "COMPLETED",
        models.Booking.completed_at >= start_date,
        models.Booking.completed_at <= end_date
    ).all()
    
    total_earnings = sum(booking.total_fare for booking in bookings)
    total_rides = len(bookings)
    
    # Calculate average rating
    rated_bookings = [b for b in bookings if b.rating is not None]
    avg_rating = sum(b.rating for b in rated_bookings) / len(rated_bookings) if rated_bookings else 0
    
    # Earnings by day
    earnings_by_day = {}
    for booking in bookings:
        day = booking.completed_at.date().isoformat()
        if day not in earnings_by_day:
            earnings_by_day[day] = {"earnings": 0, "rides": 0}
        earnings_by_day[day]["earnings"] += booking.total_fare
        earnings_by_day[day]["rides"] += 1
    
    return {
        "driver_id": driver_id,
        "period": {"start": start_date.isoformat(), "end": end_date.isoformat()},
        "total_earnings": total_earnings,
        "total_rides": total_rides,
        "avg_rating": avg_rating,
        "earnings_by_day": earnings_by_day
    }

# WebSocket endpoints
@app.websocket("/ws/student/{student_id}")
async def websocket_student_endpoint(websocket: WebSocket, student_id: int):
    await manager.connect(websocket, "student", student_id)
    try:
        while True:
            data = await websocket.receive_json()
            message_type = data.get("type")
            
            if message_type == "ping":
                await websocket.send_json({"type": "pong"})
            elif message_type == "location_update":
                # Students can update their location if needed
                pass
    except WebSocketDisconnect:
        await manager.disconnect("student", student_id)
        # No need to notify anyone when a student disconnects
    except Exception as e:
        # Handle any other exceptions
        await manager.disconnect("student", student_id)

@app.websocket("/ws/driver/{driver_id}")
async def websocket_driver_endpoint(websocket: WebSocket, driver_id: int):
    await manager.connect(websocket, "driver", driver_id)
    try:
        # Notify admins when a driver connects
        asyncio.create_task(
            manager.broadcast_to_admins({
                "type": "driver_status_update",
                "driver_id": driver_id,
                "status": "online"
            })
        )
        
        while True:
            data = await websocket.receive_json()
            message_type = data.get("type")
            
            if message_type == "ping":
                await websocket.send_json({"type": "pong"})
            elif message_type == "location_update":
                # Update driver location in database
                location = data.get("location", {})
                latitude = location.get("latitude")
                longitude = location.get("longitude")
                
                if latitude and longitude:
                    db = SessionLocal()
                    active_booking = None  # Define outside the try block
                    try:
                        # Check if location exists and update/create it
                        db_location = db.query(models.DriverLocation).filter(models.DriverLocation.driver_id == driver_id).first()
                        if db_location:
                            db_location.latitude = latitude
                            db_location.longitude = longitude
                        else:
                            db_location = models.DriverLocation(driver_id=driver_id, latitude=latitude, longitude=longitude)
                            db.add(db_location)
                        db.commit()

                        # NEW: Find active booking to notify the student
                        active_booking = db.query(models.Booking).filter(
                            models.Booking.driver_id == driver_id,
                            models.Booking.status.in_(["ASSIGNED", "ARRIVING", "PICKED_UP"])
                        ).first()

                    finally:
                        db.close()
                            
                    # Broadcast location to all admins (existing logic)
                    asyncio.create_task(
                        manager.broadcast_to_admins({
                            "type": "driver_location_update",
                            "driver_id": driver_id,
                            "location": {
                                "latitude": latitude,
                                "longitude": longitude
                            }
                        })
                    )

                    # NEW: If there's an active ride, send location to the specific student
                    if active_booking:
                        asyncio.create_task(
                            manager.send_to_student(
                                active_booking.student_id,
                                {
                                    "type": "driver_location_update",
                                    "location": {
                                        "latitude": latitude,
                                        "longitude": longitude
                                    }
                                }
                            )
                        )

            elif message_type == "status_update":
                # Update driver status (online/offline)
                status = data.get("status")
                if status in ["online", "offline"]:
                    # Update status in connection manager
                    manager.user_status[driver_id] = (status == "online")
                    
                    # Notify admins about driver status change
                    asyncio.create_task(
                        manager.broadcast_to_admins({
                            "type": "driver_status_update",
                            "driver_id": driver_id,
                            "status": status
                        })
                    )
    except WebSocketDisconnect:
        await manager.disconnect("driver", driver_id)
    except Exception as e:
        # Handle any other exceptions
        await manager.disconnect("driver", driver_id)
        # Optionally, log the error for debugging
        print(f"Driver WebSocket error: {e}")

@app.websocket("/ws/admin/{admin_id}")
async def websocket_admin_endpoint(websocket: WebSocket, admin_id: int):
    await manager.connect(websocket, "admin", admin_id)
    db = SessionLocal()
    try:
        # Send initial dashboard stats
        # db = next(get_db())
        stats = get_dashboard_stats(db=db, current_user=None)
        await websocket.send_json({
            "type": "dashboard_stats",
            "stats": stats
        })
        
        while True:
            data = await websocket.receive_json()
            message_type = data.get("type")
            
            if message_type == "ping":
                await websocket.send_json({"type": "pong"})
            elif message_type == "request_stats_update":
                # Admin requested updated stats
                db = next(get_db())
                stats = get_dashboard_stats(db)
                await websocket.send_json({
                    "type": "dashboard_stats",
                    "stats": stats
                })
    except WebSocketDisconnect:
        await manager.disconnect("admin", admin_id)
    except Exception as e:
        # Handle any other exceptions
        await manager.disconnect("admin", admin_id)
    finally:
        db.close()

# Admin endpoints
@app.get("/admin/dashboard/stats/", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    # Verify user is an admin
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to access admin dashboard")
    
    # Get active bookings count
    active_bookings_count = db.query(models.Booking).filter(
        models.Booking.status.in_(["REQUESTED", "ASSIGNED", "ARRIVING", "PICKED_UP"])
    ).count()
    
    # Get online drivers count
    online_drivers_count = manager.get_online_drivers_count()
    
    # Get total completed bookings today
    today = datetime.utcnow().date()
    today_start = datetime.combine(today, datetime.min.time())
    today_end = datetime.combine(today, datetime.max.time())
    
    completed_today = db.query(models.Booking).filter(
        models.Booking.status == "COMPLETED",
        models.Booking.completed_at >= today_start,
        models.Booking.completed_at <= today_end
    ).count()
    
    # Get total revenue today
    revenue_today = db.query(func.sum(models.Booking.total_fare)).filter(
        models.Booking.status == "completed",
        models.Booking.completed_at >= today_start,
        models.Booking.completed_at <= today_end
    ).scalar() or 0
    
    # Get current surge multiplier
    current_hour = datetime.utcnow().hour
    surge_multiplier = core.calculate_surge_multiplier(active_bookings_count, online_drivers_count)
    
    # Get bookings by status
    bookings_by_status = {
        status: db.query(models.Booking).filter(models.Booking.status == status).count()
        for status in ["REQUESTED", "ASSIGNED", "ARRIVING", "PICKED_UP", "COMPLETED", "CANCELLED"]
    }

    # Get total revenue this week
    week_start = today_start - timedelta(days=today.weekday())
    revenue_week = db.query(func.sum(models.Booking.total_fare)).filter(
        models.Booking.status == "COMPLETED",
        models.Booking.completed_at >= week_start,
        models.Booking.completed_at <= today_end
    ).scalar() or 0

    # Get top destinations
    top_destinations = db.query(
        models.Booking.destination,
        func.count(models.Booking.destination).label("count")
    ).group_by(models.Booking.destination).order_by(func.count(models.Booking.destination).desc()).limit(5).all()
    top_destinations = [{"destination": d.destination, "count": d.count} for d in top_destinations]

    # Get recent bookings
    recent_bookings = db.query(models.Booking).order_by(
        models.Booking.created_at.desc()
    ).limit(10).all()
    
    # Format recent bookings for the response
    # formatted_bookings = []
    # for booking in recent_bookings:
    #     student = db.query(models.User).filter(models.User.id == booking.student_id).first()
    #     driver = db.query(models.User).filter(models.User.id == booking.driver_id).first() if booking.driver_id else None
        
    #     formatted_bookings.append({
    #         "id": booking.id,
    #         "student_id": booking.student_id,
    #         "student_username": student.username if student else "Unknown",
    #         "driver_id": booking.driver_id,
    #         "driver_username": driver.username if driver else "Unassigned",
    #         "destination": booking.destination,
    #         "status": booking.status,
    #         "total_fare": booking.total_fare,
    #         "created_at": booking.created_at.isoformat()
    #     })
    
    # return schemas.DashboardStats(
    #     total_requests=active_bookings_count,
    #     online_drivers=online_drivers_count,
    #     active_surge_multiplier=surge_multiplier,
    #     recent_bookings=formatted_bookings,
    #     bookings_by_status=bookings_by_status,
    #     revenue_today=revenue_today,
    #     revenue_week=revenue_week,
    #     top_destinations=top_destinations
    # )
    return schemas.DashboardStats(
        total_requests=active_bookings_count,
        online_drivers=online_drivers_count,
        active_surge_multiplier=surge_multiplier,
        # Pass the original SQLAlchemy objects directly
        recent_bookings=recent_bookings, 
        bookings_by_status=bookings_by_status,
        revenue_today=revenue_today,
        revenue_week=revenue_week,
        top_destinations=top_destinations
    )

@app.get("/admin/drivers/locations/")
async def get_driver_locations(db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_active_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to access driver locations")

    online_driver_ids = manager.active_connections["driver"].keys()
    
    # Fetch real locations from the database
    locations = db.query(models.DriverLocation).filter(models.DriverLocation.driver_id.in_(online_driver_ids)).all()
    
    return locations

# Initialize database tables
models.Base.metadata.create_all(bind=engine)