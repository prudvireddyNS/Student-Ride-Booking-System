# Student Ride Booking System

A real-time ride booking system with three components:
- Student App: For booking rides
- Driver App: For accepting ride requests
- Admin Dashboard: For monitoring demand and supply

## Project Structure
```
.
├── backend/           # FastAPI backend
│   ├── venv/         # Python virtual environment
│   ├── app/          # Application code
│   └── requirements.txt
├── frontend/         # React frontend
│   ├── student/      # Student interface
│   ├── driver/       # Driver interface
│   └── admin/        # Admin dashboard
└── README.md
```

## Setup Instructions

### Backend Setup
1. Activate virtual environment:
   ```bash
   # On Windows
   backend\venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. Run the backend server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup
(To be added)

## Features
- Real-time ride booking and tracking
- Transparent fare calculation with surge pricing
- Live driver-student matching
- Admin dashboard for monitoring system status