from typing import Dict, Tuple, List, Optional
from datetime import datetime, timedelta
import math
import random

# Predefined destinations with distances and coordinates (in kilometers)
DESTINATIONS: Dict[str, Dict[str, float]] = {
    "Tirupati": {"distance": 15.0, "lat": 13.6288, "lng": 79.4192},
    "Mall": {"distance": 5.0, "lat": 13.0827, "lng": 80.2707},
    "Station": {"distance": 12.0, "lat": 13.0827, "lng": 80.2707},
    "Airport": {"distance": 20.0, "lat": 12.9941, "lng": 80.1709},
    "Beach": {"distance": 8.0, "lat": 13.0500, "lng": 80.2824}
}

# Campus location (starting point)
CAMPUS_LOCATION = {"lat": 13.0827, "lng": 80.2707}

# Fare configuration
BASE_FARE = 50.0  # Base fare in rupees
PER_KM_RATE = 10.0  # Rate per kilometer
SURGE_MULTIPLIER = 1.5  # Surge pricing multiplier
SURGE_THRESHOLD = 1.0  # Ratio of requests/drivers that triggers surge
MIN_FARE = 30.0  # Minimum fare

def calculate_surge_multiplier(active_requests: int, online_drivers: int) -> float:
    """Calculates the surge multiplier based on current demand and supply."""
    if online_drivers > 0:
        demand_ratio = active_requests / online_drivers
        if demand_ratio > SURGE_THRESHOLD:
            return SURGE_MULTIPLIER
    return 1.0

def get_distance(destination: str) -> float:
    """Get the distance for a given destination."""
    return DESTINATIONS.get(destination, {"distance": 5.0}).get("distance", 5.0)  # Default to 5km if destination not found

def get_destination_coordinates(destination: str) -> Tuple[float, float]:
    """Get the coordinates for a given destination."""
    dest_info = DESTINATIONS.get(destination, {"lat": CAMPUS_LOCATION["lat"], "lng": CAMPUS_LOCATION["lng"]})
    return dest_info.get("lat"), dest_info.get("lng")

def calculate_eta(distance: float) -> int:
    """Calculate estimated time of arrival in minutes."""
    # Assume average speed of 30 km/h
    return math.ceil(distance / 30 * 60)  # Convert to minutes and round up

def calculate_fare(destination: str, active_requests: int, online_drivers: int) -> Tuple[float, float, float, float]:
    """Calculate fare components and total fare.
    
    Returns:
        Tuple containing (base_fare, distance_fare, surge_multiplier, total_fare)
    """
    distance = get_distance(destination)
    distance_fare = distance * PER_KM_RATE
    
    # Use the new, separate function to calculate the surge
    surge_multiplier = calculate_surge_multiplier(active_requests, online_drivers)
    
    # Calculate total fare with surge pricing
    total_fare = (BASE_FARE + distance_fare) * surge_multiplier
    
    # Apply minimum fare if needed
    total_fare = max(total_fare, MIN_FARE)
    
    # Round to nearest rupee
    total_fare = round(total_fare)
    
    return BASE_FARE, distance_fare, surge_multiplier, total_fare

def is_valid_destination(destination: str) -> bool:
    """Check if the destination is in our predefined list."""
    return destination in DESTINATIONS

def get_booking_status_flow() -> Dict[str, list]:
    """Define valid status transitions for bookings."""
    return {
        "REQUESTED": ["ASSIGNED", "CANCELLED"],
        "ASSIGNED": ["ARRIVING", "CANCELLED"],
        "ARRIVING": ["PICKED_UP", "CANCELLED"],
        "PICKED_UP": ["COMPLETED", "CANCELLED"],
        "COMPLETED": [],  # Terminal state
        "CANCELLED": []   # Terminal state
    }

def get_status_description(status: str) -> str:
    """Get a user-friendly description of a booking status."""
    descriptions = {
        "REQUESTED": "Waiting for a driver",
        "ASSIGNED": "Driver assigned",
        "ARRIVING": "Driver is on the way",
        "PICKED_UP": "On the way to destination",
        "COMPLETED": "Ride completed",
        "CANCELLED": "Ride cancelled"
    }
    return descriptions.get(status, status)

def simulate_driver_location(driver_id: int, destination: str = None, progress: float = None) -> Tuple[float, float]:
    """Simulate a driver's current location based on progress to destination.
    
    Args:
        driver_id: The driver's ID (used for consistent randomization)
        destination: The destination name
        progress: A value between 0 and 1 indicating progress to destination
        
    Returns:
        Tuple of (latitude, longitude)
    """
    # If no destination or progress, generate a random location near campus
    if not destination or progress is None:
        # Use driver_id as seed for consistent randomization
        random.seed(driver_id)
        # Generate a random location within ~2km of campus
        lat_offset = (random.random() - 0.5) * 0.04
        lng_offset = (random.random() - 0.5) * 0.04
        return CAMPUS_LOCATION["lat"] + lat_offset, CAMPUS_LOCATION["lng"] + lng_offset
    
    # Otherwise interpolate between campus and destination based on progress
    dest_lat, dest_lng = get_destination_coordinates(destination)
    lat = CAMPUS_LOCATION["lat"] + (dest_lat - CAMPUS_LOCATION["lat"]) * progress
    lng = CAMPUS_LOCATION["lng"] + (dest_lng - CAMPUS_LOCATION["lng"]) * progress
    
    return lat, lng

def is_valid_status_transition(current_status: str, new_status: str) -> bool:
    """Check if the status transition is valid."""
    valid_transitions = get_booking_status_flow()
    return new_status in valid_transitions.get(current_status, [])