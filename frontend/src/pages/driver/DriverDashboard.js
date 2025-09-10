// src/components/DriverDashboard.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { FiLogOut, FiDollarSign, FiCheckCircle, FiClipboard, FiMapPin, FiUser } from 'react-icons/fi';
import * as api from '../../api';


// --- Helper Components ---
const StatCard = ({ label, value, icon, color }) => (
    <div className={`p-4 rounded-lg shadow-md flex items-center ${color}`}>
        {icon}
        <div className="ml-4">
            <p className="text-sm font-medium">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    </div>
);

function MapUpdater({ bounds }) {
    const map = useMap();
  
    useEffect(() => {
      if (bounds && bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }, [bounds, map]);
  
    return null;
  }

// --- Main Dashboard Component ---
export default function DriverDashboard() {
    const [user, setUser] = useState(null);
    const [isOnline, setIsOnline] = useState(false);
    const [availableBookings, setAvailableBookings] = useState([]);
    const [activeBooking, setActiveBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('rides');
    const [earnings, setEarnings] = useState(null);
    // const [studentLocation, setStudentLocation] = useState(null);
    // const [driverLocation, setDriverLocation] = useState(null);
    const [studentLocation, setStudentLocation] = useState(null);
    const [driverLocation, setDriverLocation] = useState(null);
    const locationInterval = useRef(null);
    const ws = useRef(null);
    const navigate = useNavigate();
    
    // Hardcoded location data
    const CAMPUS_LOCATION = [13.6288, 79.4192];
    const DESTINATIONS = {
        "Tirupati": [13.6288, 79.4192],
        "Mall": [13.6500, 79.4200],
        "Station": [13.6333, 79.4167],
        "Airport": [13.6333, 79.3500]
    };

    const setupWebSocket = useCallback((userId) => {
        if (ws.current) ws.current.close();

        ws.current = new WebSocket(`ws://localhost:8000/ws/driver/${userId}`);
        ws.current.onopen = () => console.log("WebSocket Connected");
        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'new_booking') {
                setAvailableBookings(prev => [data.booking, ...prev.filter(b => b.id !== data.booking.id)]);
                toast.success('New ride request!');
            } else if (data.type === 'student_location_update') { // NEW: Handle student location
                if (data.location) {
                    setStudentLocation([data.location.latitude, data.location.longitude]);
                }
            }
        };
        ws.current.onclose = () => console.log("WebSocket Disconnected");
    }, []);

    useEffect(() => {
        const initialize = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem('user'));
                if (!userData || userData.role !== 'driver') {
                    navigate('/login');
                    return;
                }
                setUser(userData);
                setIsOnline(userData.is_active === 1);
                
                const currentBooking = await api.getActiveBookingForDriver(userData.id);
                if (currentBooking) setActiveBooking(currentBooking);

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
    
    useEffect(() => {
        const interval = setInterval(() => {
            navigator.geolocation.getCurrentPosition((position) => {
                setDriverLocation([position.coords.latitude, position.coords.longitude]);
            });
        }, 3000); // Update every 3 seconds
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (activeBooking && activeBooking.pickup_latitude) {
            setStudentLocation([activeBooking.pickup_latitude, activeBooking.pickup_longitude]);
        } else {
            setStudentLocation(null); // Clear location when ride ends
        }
    }, [activeBooking]);

    useEffect(() => {
        const sendLocation = () => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
                        ws.current.send(JSON.stringify({
                            type: 'location_update',
                            location: { latitude, longitude }
                        }));
                    }
                },
                (error) => console.error("Geolocation error:", error),
                { enableHighAccuracy: true }
            );
        };
        if (isOnline) {
            if (locationInterval.current) clearInterval(locationInterval.current);
            locationInterval.current = setInterval(sendLocation, 5000);
        }
        return () => {
            if (locationInterval.current) clearInterval(locationInterval.current);
        };
    }, [isOnline]);

    useEffect(() => {
        const fetchRequests = async () => {
            if (isOnline && !activeBooking) {
                try {
                    const requests = await api.getRequestedBookings();
                    setAvailableBookings(requests);
                } catch (error) {
                    console.error("Failed to fetch requests", error);
                }
            } else {
                setAvailableBookings([]);
            }
        };
        fetchRequests();
    }, [isOnline, activeBooking]);

    const toggleOnlineStatus = async () => {
      setActionLoading(true);
      // The api.js file should be updated to include a function for the new endpoint
      // For now, we'll show the direct fetch call.
      
      try {
        const token = localStorage.getItem('token');
        const userId = user?.id || localStorage.getItem('userId');
        
        // OLD ENDPOINT: const response = await fetch(`http://localhost:8000/users/${userId}`, {
        // NEW, DEDICATED ENDPOINT:
        const response = await fetch(`http://localhost:8000/users/me/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            is_active: !isOnline ? 1 : 0,
          }),
        });
        
        if (response.ok) {
          const updatedUser = await response.json();
          setIsOnline(updatedUser.is_active === 1);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          toast.success(`You are now ${updatedUser.is_active ? 'Online' : 'Offline'}`);
          
          if (ws.current && ws.current.readyState === WebSocket.OPEN) {
            ws.current.send(JSON.stringify({
              type: 'status_update', // Corrected from 'driver_status'
              status: !isOnline ? 'online' : 'offline'
            }));
          }
        } else {
          const errorData = await response.json();
          toast.error(errorData.detail || 'Failed to update status');
        }
      } catch (error) {
        console.error('Failed to toggle status:', error);
        toast.error('Network error. Please try again.');
      } finally {
        setActionLoading(false);
      }
    };

    const handleAcceptBooking = async (bookingId) => {
        setActionLoading(true);
        try {
            const accepted = await api.acceptBooking(bookingId);
            setActiveBooking(accepted);
            setAvailableBookings(prev => prev.filter(b => b.id !== bookingId));
            toast.success("Ride accepted!");
        } catch (error) {
            toast.error(error.detail || "Could not accept ride.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateBookingStatus = async (status) => {
        if (!activeBooking) return;
        setActionLoading(true);
        try {
            const updated = await api.updateBooking(activeBooking.id, { status });
            setActiveBooking(updated);
            if (status === 'COMPLETED') {
                toast.success("Ride completed! Well done.");
                setTimeout(() => {
                    setActiveBooking(null);
                    if (activeTab === 'earnings') fetchEarnings(); // Refresh earnings
                }, 3000);
            } else {
                toast.success(`Status updated to ${status}.`);
            }
        } catch (error) {
            toast.error(error.detail || `Failed to update status.`);
        } finally {
            setActionLoading(false);
        }
    };
    
    const fetchEarnings = async () => {
        if (user?.id) {
            try {
                const earningsData = await api.getDriverEarnings(user.id);
                setEarnings(earningsData);
            } catch (error) {
                toast.error("Could not fetch earnings data.");
            }
        }
    };

    useEffect(() => {
        if (activeTab === 'earnings') {
            fetchEarnings();
        }
    }, [activeTab, user]);

    // this useEffect to handle sending location updates
    useEffect(() => {
        // Function to send location update via WebSocket
        const sendLocation = () => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
                        ws.current.send(JSON.stringify({
                            type: 'location_update',
                            location: { latitude, longitude }
                        }));
                    }
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    toast.error("Could not get your location. Please enable location services.");
                },
                { enableHighAccuracy: true } // Option for better accuracy
            );
        };

        // Start sending location when driver is online and WebSocket is connected
        if (isOnline && ws.current && ws.current.readyState === WebSocket.OPEN) {
            // Clear any existing interval to prevent duplicates
            if (locationInterval.current) clearInterval(locationInterval.current);
            
            // Send location immediately and then every 5 seconds
            sendLocation(); 
            locationInterval.current = setInterval(sendLocation, 5000);
        }

        // Cleanup function: clear the interval when component unmounts
        // or when the driver goes offline.
        return () => {
            if (locationInterval.current) {
                clearInterval(locationInterval.current);
            }
        };
    }, [isOnline]); // This effect depends only on the 'isOnline' state

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (loading) return <div>Loading...</div>;
    
    const getNextStatusAction = () => {
        switch (activeBooking?.status) {
            case 'ASSIGNED': return { next: 'ARRIVING', text: 'Confirm Arrival' };
            case 'ARRIVING': return { next: 'PICKED_UP', text: 'Pick Up Student' };
            case 'PICKED_UP': return { next: 'COMPLETED', text: 'Complete Ride' };
            default: return null;
        }
    };
    const nextAction = getNextStatusAction();
    const destinationCoords = DESTINATIONS[activeBooking?.destination];
    // const polyline = destinationCoords ? [CAMPUS_LOCATION, destinationCoords] : [];

    const polyline = driverLocation && studentLocation ? [driverLocation, studentLocation] : [];

    const bounds =
    driverLocation && studentLocation
      ? [driverLocation, studentLocation]
      : null;

    const mapCenter = driverLocation || [13.6288, 79.4192];

    return (
        <>
            <Toaster position="top-center" />
            <div className="flex h-screen bg-gray-100 font-sans">
                {/* Sidebar */}
                <div className="w-64 bg-gray-800 text-white flex flex-col">
                    <div className="p-5 text-xl font-bold border-b border-gray-700">Driver Panel</div>
                    <nav className="flex-grow">
                        <a onClick={() => setActiveTab('rides')} className={`block py-3 px-5 cursor-pointer ${activeTab === 'rides' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>Rides</a>
                        <a onClick={() => setActiveTab('earnings')} className={`block py-3 px-5 cursor-pointer ${activeTab === 'earnings' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>Earnings</a>
                    </nav>
                    <div className="p-5 border-t border-gray-700">
                        <p className="text-sm">{user?.username}</p>
                        <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white flex items-center gap-2 mt-1"><FiLogOut/> Logout</button>
                    </div>
                </div>

                {/* Main Content */}
                <main className="flex-1 flex flex-col">
                    <header className="bg-white shadow-sm p-4 flex justify-end items-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={isOnline} onChange={toggleOnlineStatus} disabled={actionLoading || !!activeBooking} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-600"></div>
                            <span className="ml-3 text-sm font-medium text-gray-900">{isOnline ? 'Online' : 'Offline'}</span>
                        </label>
                    </header>

                    <div className="flex-1 p-6 overflow-y-auto">
                        {activeTab === 'rides' && (
                            <div>
                                {activeBooking ? (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="bg-white p-6 rounded-lg shadow-md">
                                            <h2 className="text-2xl font-bold mb-4">Active Ride</h2>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center"><span className="text-gray-500">Status:</span><span className="font-bold text-blue-600">{activeBooking.status}</span></div>
                                                <div className="flex justify-between items-center"><span className="text-gray-500">Student ID:</span><span>{activeBooking.student_id}</span></div>
                                                <div className="flex justify-between items-center"><span className="text-gray-500">Destination:</span><span>{activeBooking.destination}</span></div>
                                                <div className="flex justify-between items-center"><span className="text-gray-500">Fare:</span><span className="font-bold text-lg">₹{activeBooking.total_fare.toFixed(2)}</span></div>
                                            </div>
                                            {nextAction && (
                                                <button onClick={() => handleUpdateBookingStatus(nextAction.next)} disabled={actionLoading} className="w-full mt-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-400">
                                                    {actionLoading ? 'Updating...' : nextAction.text}
                                                </button>
                                            )}
                                        </div>
                                        <div className="h-96 rounded-lg overflow-hidden shadow-md">
                                            <MapContainer center={mapCenter} zoom={15} style={{ height: '100%', width: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                            
                                            {/* Driver's Marker (You are here) */}
                                            {driverLocation && <Marker position={driverLocation} />}
                                            
                                            {/* Student's Marker */}
                                            {studentLocation && <Marker position={studentLocation} />}

                                            {/* Red line connecting driver and student */}
                                            <Polyline pathOptions={{ color: 'red' }} positions={bounds || []} />

                                            {/* NEW: Add the MapUpdater component here */}
                                            <MapUpdater bounds={bounds} />
                                            </MapContainer>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <h2 className="text-2xl font-bold mb-4">Available Requests</h2>
                                        {isOnline ? (
                                            availableBookings.length > 0 ? (
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    {availableBookings.map(booking => (
                                                        <div key={booking.id} className="bg-white p-4 rounded-lg shadow-md flex flex-col justify-between">
                                                            <div className="mb-4">
                                                                <div className="flex items-center text-lg font-semibold"><FiMapPin className="mr-2 text-blue-500"/>{booking.destination}</div>
                                                                <div className="flex items-center text-sm mt-2"><FiUser className="mr-2 text-gray-500"/>Student ID: {booking.student_id}</div>
                                                                <div className="text-center text-2xl font-bold my-3 text-green-600">₹{booking.total_fare.toFixed(2)}</div>
                                                            </div>
                                                            <button onClick={() => handleAcceptBooking(booking.id)} disabled={actionLoading} className="w-full py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400">Accept</button>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : <p className="text-gray-500">No available requests at the moment. Great job!</p>
                                        ) : <p className="text-gray-500">Go online to see ride requests.</p>}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'earnings' && earnings && (
                            <div>
                                <h2 className="text-2xl font-bold mb-6">Your Earnings</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                    <StatCard label="Total Earnings" value={`₹${earnings.total_earnings.toFixed(2)}`} icon={<FiDollarSign size={32} className="text-white"/>} color="bg-green-500 text-white" />
                                    <StatCard label="Total Rides" value={earnings.total_rides} icon={<FiCheckCircle size={32} className="text-white"/>} color="bg-blue-500 text-white" />
                                    <StatCard label="Avg. Rating" value={earnings.avg_rating.toFixed(1) + ' ★'} icon={<FiClipboard size={32} className="text-white"/>} color="bg-yellow-500 text-white" />
                                </div>
                                <div className="bg-white p-6 rounded-lg shadow-md">
                                    <h3 className="text-lg font-semibold mb-4">Earnings This Month</h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={Object.entries(earnings.earnings_by_day).map(([day, data]) => ({ day, ...data }))}>
                                            <XAxis dataKey="day" />
                                            <YAxis />
                                            <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                                            <Bar dataKey="earnings" fill="#8884d8" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}