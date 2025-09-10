# Campus Ride - Student Ride Booking System

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

Campus Ride is a full-stack, real-time ride booking application designed for university campuses. It connects students with drivers for trips to common nearby destinations. The system features a powerful admin dashboard for monitoring and management, a streamlined interface for students to book rides, and a dedicated panel for drivers to manage requests and track earnings.

## ✨ Features

The application is divided into three distinct roles, each with a feature-rich dashboard:

### 👨‍🎓 Student Dashboard
* **Instant Fare Estimation:** Get a fare breakdown before booking.
* **Effortless Booking:** Book a ride to predefined campus-adjacent locations in a few clicks.
* **Live Tracking:** View your assigned driver's location in real-time on an interactive map.
* **Real-time Updates:** Receive instant WebSocket notifications for booking status changes (Assigned, Arriving, Completed).
* **Ride History:** View a complete history of all past rides.
* **Rating & Feedback:** Rate your ride and provide feedback after completion.

### 🚗 Driver Dashboard
* **Availability Toggle:** Go online to receive ride requests or offline when unavailable.
* **Ride Request Management:** View and accept incoming ride requests from a clean interface.
* **Active Ride Management:** Update the ride status (Arriving, Picked Up, Completed) with interactive controls.
* **Route Visualization:** See the pickup and destination route on a map for the active ride.
* **Earnings Analytics:** Track total earnings, total rides, and average rating on a dedicated earnings page with charts.

### 👑 Admin Dashboard
* **Live Overview:** Monitor key metrics in real-time, including active requests, online drivers, and revenue.
* **Data Visualization:** View bookings by status and revenue trends with interactive charts.
* **Live Driver Map:** See the real-time location of all online drivers on a campus-wide map.
* **Booking Management:** View a comprehensive list of all recent and historical bookings.
* **System Monitoring:** Keep track of the current surge multiplier based on demand.

## 🛠️ Technology Stack

| Area      | Technologies                                                                 |
| :-------- | :--------------------------------------------------------------------------- |
| **Backend** | Python, FastAPI, SQLAlchemy, Uvicorn, SQLite, JWT, WebSockets              |
| **Frontend**| React, React Router, Tailwind CSS, Leaflet & React-Leaflet, Recharts, Axios |
| **Database**| SQLite (for development)                                                     |

## 🚀 Getting Started

Follow these instructions to get the project up and running on your local machine.

### Prerequisites

* **Python 3.8+** and `pip`
* **Node.js v16+** and `npm`

### 1. Backend Setup

First, you'll need a `requirements.txt` file for the Python dependencies. Create this file in your root directory:

**`requirements.txt`**
```
fastapi
uvicorn[standard]
sqlalchemy
python-jose[cryptography]
passlib[bcrypt]
python-multipart
```
Now, follow these steps in your terminal:

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd <your-project-folder>

# 2. Create and activate a Python virtual environment
# On macOS/Linux:
python3 -m venv venv
source venv/bin/activate

# On Windows:
python -m venv venv
.\venv\Scripts\activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Run the FastAPI server
# The backend code is in a sub-folder, e.g., "backend"
# If main.py is in the root, just run this from the root
uvicorn main:app --reload --port 8000
```
Your backend API will now be running at http://localhost:8000. You can access the auto-generated API documentation at http://localhost:8000/docs.

### 2. Frontend Setup
In a new terminal window, navigate to your frontend directory and run:
```bash
# 1. Navigate to the frontend project folder (e.g., "frontend")
cd <path-to-your-frontend-folder>

# 2. Install Node.js dependencies
npm install

# 3. Start the React development server
npm start
```
Your React application should now be running and will open automatically at http://localhost:3000.