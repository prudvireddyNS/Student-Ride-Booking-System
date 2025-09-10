// src/components/StudentDashboard.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'; 
import { FiLogOut, FiMapPin, FiClock, FiStar, FiUser } from 'react-icons/fi';
import * as api from '../../api';

// --- Reusable Components ---
const StatCard = ({ icon, label, value, color }) => (
    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
        <div className={`mr-3 p-2 rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-sm font-semibold text-gray-800">{value}</p>
        </div>
    </div>
);

const RideHistory = ({ history }) => (
    <div className="space-y-3 pr-2 overflow-y-auto max-h-[calc(100vh-250px)]">
        {history.length > 0 ? history.map(ride => (
            <div key={ride.id} className="bg-white p-4 rounded-lg border">
                <div className="flex justify-between items-center">
                    <p className="font-semibold text-gray-800">{ride.destination}</p>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${getStatusBadgeColor(ride.status)}`}>
                        {ride.status}
                    </span>
                </div>
                <div className="text-sm text-gray-500 mt-2 flex justify-between">
                    <span>{new Date(ride.created_at).toLocaleString()}</span>
                    <span className="font-bold text-gray-700">₹{ride.total_fare.toFixed(2)}</span>
                </div>
            </div>
        )) : <p className="text-center text-gray-500 mt-8">No past rides found.</p>}
    </div>
);

const RatingModal = ({ booking, onSubmit, onClose }) => {
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');

    const handleSubmit = () => {
        if (rating === 0) {
            toast.error("Please select a star rating.");
            return;
        }
        onSubmit(booking.id, rating, feedback);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
                <h3 className="text-xl font-bold text-center mb-2">Rate Your Ride</h3>
                <p className="text-center text-gray-600 mb-4">How was your trip to {booking.destination}?</p>
                <div className="flex justify-center text-4xl text-gray-300 mb-4">
                    {[1, 2, 3, 4, 5].map(star => (
                        <button key={star} onClick={() => setRating(star)} className="focus:outline-none">
                            <FiStar className={`transition-colors ${rating >= star ? 'text-yellow-400' : 'hover:text-yellow-300'}`} />
                        </button>
                    ))}
                </div>
                <textarea
                    className="w-full p-2 border rounded-md text-sm"
                    rows="3"
                    placeholder="Add a comment (optional)..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                />
                <div className="mt-4 flex gap-3">
                    <button onClick={onClose} className="w-1/2 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                        Skip
                    </button>
                    <button onClick={handleSubmit} className="w-1/2 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

function MapUpdater({ bounds }) {
    const map = useMap(); // Get the map instance from the parent MapContainer
  
    useEffect(() => {
      // Check if we have valid bounds (an array of two coordinates)
      if (bounds && bounds.length > 0) {
        // fitBounds automatically calculates the best zoom level and center
        // to show all points in the 'bounds' array.
        map.fitBounds(bounds, { padding: [50, 50] }); // Add some padding
      }
    }, [bounds, map]); // Rerun this effect when the bounds change
  
    return null; // This component doesn't render any visible element
  }

// --- Main Dashboard Component ---
export default function StudentDashboard() {
    const [user, setUser] = useState(null);
    const [destination, setDestination] = useState('');
    const [fareEstimate, setFareEstimate] = useState(null);
    const [booking, setBooking] = useState(null);
    // const [driverLocation, setDriverLocation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [showRatingModal, setShowRatingModal] = useState(null);
    const [rideHistory, setRideHistory] = useState([]);
    const [activeTab, setActiveTab] = useState('book');
    // const [currentLocation, setCurrentLocation] = useState(null); // Student's own location
    const [currentLocation, setCurrentLocation] = useState(null);
    const [driverLocation, setDriverLocation] = useState(null);
    const locationInterval = useRef(null);
    const ws = useRef(null);
    const navigate = useNavigate();

    const setupWebSocket = useCallback((userId) => {
        if (ws.current) ws.current.close();

        ws.current = new WebSocket(`ws://localhost:8000/ws/student/${userId}`);
        ws.current.onopen = () => console.log('WebSocket Connected');
        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'booking_update') {
                setBooking(data.booking);
                if (data.booking.status === 'COMPLETED' && !data.booking.rating) {
                    setShowRatingModal(data.booking);
                } else if (['COMPLETED', 'CANCELLED'].includes(data.booking.status)) {
                    setTimeout(() => {
                        setBooking(null);
                        setFareEstimate(null);
                        setDriverLocation(null);
                    }, 5000);
                }
            } else if (data.type === 'driver_location_update') {
                if (data.location) {
                    setDriverLocation([data.location.latitude, data.location.longitude]);
                }
            }
        };
        ws.current.onclose = () => console.log('WebSocket Disconnected');
        ws.current.onerror = (error) => console.error('WebSocket Error:', error);
    }, []);

    // MODIFIED: Main initialization effect
    useEffect(() => {
        // Get student's initial location on component load
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setCurrentLocation([latitude, longitude]);
            },
            () => toast.error("Please enable location services to use the app."),
            { enableHighAccuracy: true }
        );

        const initialize = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem('user'));
                if (!userData || userData.role !== 'student') {
                    navigate('/login');
                    return;
                }
                setUser(userData);
                const activeBooking = await api.getActiveBookingForUser(userData.id);
                if (activeBooking) {
                    setBooking(activeBooking);
                }
                setupWebSocket(userData.id);
            } catch (error) {
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };
        initialize();
        return () => ws.current?.close();
    }, [navigate, setupWebSocket]);

    // NEW: Effect to stream student's location during an active ride
    useEffect(() => {
        const sendLocationUpdate = () => {
            if (!ws.current || ws.current.readyState !== WebSocket.OPEN) return;
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                setCurrentLocation([latitude, longitude]); // Update location state
                ws.current.send(JSON.stringify({
                    type: 'location_update',
                    location: { latitude, longitude }
                }));
            });
        };

        if (booking && ['REQUESTED', 'ASSIGNED', 'ARRIVING'].includes(booking.status)) {
            if (locationInterval.current) clearInterval(locationInterval.current);
            locationInterval.current = setInterval(sendLocationUpdate, 5000);
        } else {
            if (locationInterval.current) clearInterval(locationInterval.current);
        }

        return () => { // Cleanup
            if (locationInterval.current) clearInterval(locationInterval.current);
        };
    }, [booking]);

    // MODIFIED: Send pickup coordinates to the backend
    const handleGetEstimate = async () => {
        if (!destination || !currentLocation) {
            toast.error("Please select a destination and enable location.");
            return;
        }
        setActionLoading(true);
        try {
            const estimate = await api.getFareEstimate({
                student_id: user.id,
                destination,
                pickup_latitude: currentLocation[0],
                pickup_longitude: currentLocation[1],
            });
            setFareEstimate(estimate);
            toast.success("Fare estimate calculated!");
        } catch (error) {
            toast.error(error.detail || "Could not get estimate.");
        } finally {
            setActionLoading(false);
        }
    };
    
    // MODIFIED: Send pickup coordinates to the backend
    const handleBookRide = async () => {
        if (!fareEstimate || !currentLocation) return;
        setActionLoading(true);
        try {
            const newBooking = await api.createBooking({
                student_id: user.id,
                destination,
                pickup_latitude: currentLocation[0],
                pickup_longitude: currentLocation[1],
            });
            setBooking(newBooking);
            setFareEstimate(null);
            toast.success("Ride booked successfully! Searching for a driver.");
        } catch (error) {
            toast.error(error.detail || "Could not book ride.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        if (!booking) return;
        setActionLoading(true);
        try {
            await api.updateBooking(booking.id, { status: 'CANCELLED' });
            toast.success("Booking has been cancelled.");
            setBooking(null);
            setFareEstimate(null);
        } catch (error) {
            toast.error(error.detail || "Failed to cancel booking.");
        } finally {
            setActionLoading(false);
        }
    };
    
    const handleRateRide = async (bookingId, rating, feedback) => {
        try {
            await api.rateBooking(bookingId, rating, feedback);
            toast.success("Thank you for your feedback!");
            setShowRatingModal(null);
            // Optionally update ride history to reflect rating
        } catch (error) {
            toast.error(error.detail || "Failed to submit rating.");
        }
    };
    
    const fetchHistory = async () => {
        if (user?.id) {
            try {
                const historyData = await api.getStudentHistory(user.id);
                setRideHistory(historyData);
            } catch (error) {
                toast.error("Could not fetch ride history.");
            }
        }
    };
    
    useEffect(() => {
        if (activeTab === 'history') {
            fetchHistory();
        }
    }, [activeTab, user]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (loading) {
        return <div className="h-screen w-screen flex items-center justify-center">Loading...</div>;
    }

    // MODIFIED: Map logic to use live data
    const polyline = currentLocation && driverLocation ? [currentLocation, driverLocation] : [];

    const bounds =
    currentLocation && driverLocation
      ? [currentLocation, driverLocation]
      : null;

    const mapCenter = currentLocation || [13.6288, 79.4192];

    return (
        <>
            <Toaster position="top-center" />
            {showRatingModal && <RatingModal booking={showRatingModal} onSubmit={handleRateRide} onClose={() => setShowRatingModal(null)} />}
            <div className="flex h-screen font-sans bg-gray-100">
                {/* Control Panel */}
                <div className="w-1/3 min-w-[400px] h-full bg-white shadow-lg flex flex-col p-6">
                    <header className="flex justify-between items-center pb-4 border-b">
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">Welcome, {user?.username}!</h1>
                            <p className="text-sm text-gray-500">Ready for your next ride?</p>
                        </div>
                        <button onClick={handleLogout} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
                            <FiLogOut size={20} />
                        </button>
                    </header>

                    <nav className="my-4 flex border-b">
                        <button onClick={() => setActiveTab('book')} className={`py-2 px-4 text-sm font-semibold ${activeTab === 'book' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>Book a Ride</button>
                        <button onClick={() => setActiveTab('history')} className={`py-2 px-4 text-sm font-semibold ${activeTab === 'history' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>Ride History</button>
                    </nav>

                    {activeTab === 'book' ? (
                        <div className="flex-grow">
                            {/* Booking State Machine UI */}
                            {!booking && (
                                <div className="space-y-4">
                                    <h2 className="font-bold text-lg">New Ride</h2>
                                    <select
                                        className="w-full p-3 border rounded-md"
                                        value={destination}
                                        onChange={(e) => { setDestination(e.target.value); setFareEstimate(null); }}
                                    >
                                        <option value="">Select Destination</option>
                                        <option value="Tirupati">Tirupati</option>
                                        <option value="Mall">Mall</option>
                                        <option value="Station">Station</option>
                                        <option value="Airport">Airport</option>
                                    </select>
                                    <button onClick={handleGetEstimate} disabled={!destination || actionLoading} className="w-full py-3 bg-gray-800 text-white rounded-md hover:bg-black disabled:bg-gray-300">
                                        {actionLoading ? 'Calculating...' : 'Get Fare Estimate'}
                                    </button>
                                    
                                    {fareEstimate && (
                                        <div className="p-4 bg-gray-50 rounded-lg border animate-fade-in">
                                            <h3 className="font-bold mb-2">Estimate Details</h3>
                                            <div className="space-y-1 text-sm">
                                                <div className="flex justify-between"><span>Base Fare:</span><span>₹{fareEstimate.base_fare.toFixed(2)}</span></div>
                                                <div className="flex justify-between"><span>Distance Fare:</span><span>₹{fareEstimate.distance_fare.toFixed(2)}</span></div>
                                                <div className="flex justify-between"><span>Surge:</span><span>{fareEstimate.surge_multiplier.toFixed(1)}x</span></div>
                                                <hr className="my-1"/>
                                                <div className="flex justify-between font-bold text-base"><span>Total:</span><span>₹{fareEstimate.total_fare.toFixed(2)}</span></div>
                                            </div>
                                            <button onClick={handleBookRide} disabled={actionLoading} className="w-full mt-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300">
                                                {actionLoading ? 'Booking...' : 'Confirm & Book Ride'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {booking && (
                                <div className="space-y-4 animate-fade-in">
                                    <h2 className="font-bold text-lg">Ride Status</h2>
                                    <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                                        <div className="flex items-center">
                                            <FiMapPin className="text-blue-500 mr-3" size={20}/>
                                            <p className="font-semibold text-gray-800">{booking.destination}</p>
                                        </div>
                                        <p className="mt-1 text-sm text-center font-bold px-3 py-1 bg-blue-100 text-blue-800 rounded-full">{booking.status}</p>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-3">
                                        {booking.driver && <StatCard icon={<FiUser size={16}/>} label="Driver" value={booking.driver.username} color="bg-green-100 text-green-600"/>}
                                        {booking.estimated_arrival && <StatCard icon={<FiClock size={16}/>} label="ETA" value={`${new Date(booking.estimated_arrival).toLocaleTimeString()}`} color="bg-yellow-100 text-yellow-600"/>}
                                    </div>

                                    {['REQUESTED', 'ASSIGNED'].includes(booking.status) && (
                                        <button onClick={handleCancelBooking} disabled={actionLoading} className="w-full py-3 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-red-300">
                                            {actionLoading ? 'Cancelling...' : 'Cancel Ride'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <RideHistory history={rideHistory} />
                    )}
                </div>

                {/* Map View */}
                <div className="w-2/3 h-full">
                    {/* MODIFIED: We no longer need to set zoom manually as fitBounds will handle it */}
                    <MapContainer center={mapCenter} zoom={15} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    
                    {/* Student's Marker (You are here) */}
                    {currentLocation && <Marker position={currentLocation} />}
                    
                    {/* Driver's Marker */}
                    {driverLocation && <Marker position={driverLocation} />}

                    {/* Blue line connecting student and driver */}
                    <Polyline pathOptions={{ color: 'blue' }} positions={bounds || []} />

                    {/* NEW: Add the MapUpdater component here */}
                    <MapUpdater bounds={bounds} />
                    </MapContainer>
                </div>
            </div>
        </>
    );
}

// Helper to style status badges
function getStatusBadgeColor(status) {
  switch (status) {
    case 'REQUESTED': return 'bg-yellow-100 text-yellow-800';
    case 'ASSIGNED': case 'ARRIVING': case 'PICKED_UP': return 'bg-blue-100 text-blue-800';
    case 'COMPLETED': return 'bg-green-100 text-green-800';
    case 'CANCELLED': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}