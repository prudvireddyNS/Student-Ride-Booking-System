from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True, nullable=True)
    hashed_password = Column(String, nullable=True)
    role = Column(String)  # 'student', 'driver', 'admin'
    is_active = Column(Integer, default=1)  # For drivers to toggle online/offline
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    bookings_as_student = relationship('Booking', foreign_keys='Booking.student_id', back_populates='student')
    bookings_as_driver = relationship('Booking', foreign_keys='Booking.driver_id', back_populates='driver')
    location = relationship('DriverLocation', back_populates='driver', uselist=False)

class Booking(Base):
    __tablename__ = 'bookings'
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey('users.id'))
    driver_id = Column(Integer, ForeignKey('users.id'), nullable=True)
    # pickup_location = Column(String, default="Campus")
    pickup_latitude = Column(Float, nullable=True)
    pickup_longitude = Column(Float, nullable=True)
    destination = Column(String)
    base_fare = Column(Float)
    distance_fare = Column(Float)
    surge_multiplier = Column(Float, default=1.0)
    total_fare = Column(Float)
    status = Column(String)  # 'REQUESTED', 'ASSIGNED', 'ARRIVING', 'PICKED_UP', 'COMPLETED', 'CANCELLED'
    rating = Column(Integer, nullable=True)  # 1-5 star rating
    feedback = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    estimated_arrival = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    
    student = relationship('User', foreign_keys=[student_id], back_populates='bookings_as_student')
    driver = relationship('User', foreign_keys=[driver_id], back_populates='bookings_as_driver')

class DriverLocation(Base):
    __tablename__ = 'driver_locations'
    
    id = Column(Integer, primary_key=True, index=True)
    driver_id = Column(Integer, ForeignKey('users.id'), unique=True)
    latitude = Column(Float)
    longitude = Column(Float)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    driver = relationship('User', back_populates='location')

class Notification(Base):
    __tablename__ = 'notifications'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    message = Column(String)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship('User')

# Create tables
def init_db(db_url: str):
    engine = create_engine(db_url)
    Base.metadata.create_all(bind=engine)