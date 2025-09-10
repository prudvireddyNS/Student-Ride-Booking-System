// src/components/AdminDashboard.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { FiLogOut, FiUsers, FiClipboard, FiDollarSign, FiTrendingUp } from 'react-icons/fi';
import * as api from '../../api';

// --- Reusable Components ---
const StatCard = ({ title, value, icon, color }) => (
    <div className="bg-white p-5 rounded-lg shadow-md flex items-center">
        <div className={`p-3 rounded-full mr-4 ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

// --- Main Dashboard Component ---
export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [driverLocations, setDriverLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const ws = useRef(null);
    const navigate = useNavigate();

    // Map centered on campus
    const CAMPUS_LOCATION = [13.6288, 79.4192];
    
    const fetchAllData = useCallback(async () => {
        try {
            const [statsData, locationsData] = await Promise.all([
                api.getDashboardStats(),
                api.getDriverLocations()
            ]);
            setStats(statsData);
            setDriverLocations(locationsData);
        } catch (error) {
            toast.error("Failed to fetch initial data.");
            if (error.status === 401 || error.status === 403) navigate('/login');
        }
    }, [navigate]);

    const setupWebSocket = useCallback((userId) => {
        if (ws.current) ws.current.close();
        
        ws.current = new WebSocket(`ws://localhost:8000/ws/admin/${userId}`);
        ws.current.onopen = () => console.log('Admin WebSocket Connected');
        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'dashboard_update') {
                setStats(data.stats);
                toast.success('Dashboard has been updated!');
            } else if (data.type === 'driver_location_update') {
                setDriverLocations(prev => {
                    const existing = prev.find(d => d.driver_id === data.driver_id);
                    if (existing) {
                        return prev.map(d => d.driver_id === data.driver_id ? { ...d, ...data.location } : d);
                    }
                    return [...prev, { driver_id: data.driver_id, ...data.location }];
                });
            } else if (data.type === 'driver_status_update') {
                fetchAllData(); // Refresh all data on status change
                toast.info(`Driver ${data.driver_id} is now ${data.status}.`);
            }
        };
        ws.current.onclose = () => console.log('Admin WebSocket Disconnected');
    }, [fetchAllData]);

    useEffect(() => {
        const initialize = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem('user'));
                if (!userData || userData.role !== 'admin') {
                    navigate('/login');
                    return;
                }
                setUser(userData);
                await fetchAllData();
                setupWebSocket(userData.id);
            } catch (error) {
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };
        initialize();

        const interval = setInterval(fetchAllData, 60000); // Refresh data every minute
        return () => {
            ws.current?.close();
            clearInterval(interval);
        };
    }, [navigate, fetchAllData, setupWebSocket]);
    
    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (loading || !stats) {
        return <div className="h-screen w-screen flex items-center justify-center font-bold text-xl">Loading Admin Dashboard...</div>;
    }

    const bookingStatusData = Object.entries(stats.bookings_by_status).map(([name, value]) => ({ name, value }));
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF1943'];

    return (
        <>
            <Toaster position="top-right" />
            <div className="flex h-screen bg-gray-50 font-sans">
                {/* Sidebar */}
                <aside className="w-64 bg-gray-800 text-white flex flex-col">
                    <div className="p-5 text-xl font-bold border-b border-gray-700">Admin Panel</div>
                    <nav className="flex-grow p-4">
                        <p className="text-gray-400 text-sm uppercase">Analytics</p>
                    </nav>
                    <div className="p-5 border-t border-gray-700">
                        <p className="text-sm">{user?.username}</p>
                        <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white flex items-center gap-2 mt-1"><FiLogOut/> Logout</button>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-8 overflow-y-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Overview</h1>

                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Total Requests" value={stats.total_requests} icon={<FiClipboard size={24} className="text-blue-500"/>} color="bg-blue-100"/>
                        <StatCard title="Online Drivers" value={stats.online_drivers} icon={<FiUsers size={24} className="text-green-500"/>} color="bg-green-100"/>
                        <StatCard title="Revenue Today" value={`₹${stats.revenue_today.toFixed(2)}`} icon={<FiDollarSign size={24} className="text-yellow-500"/>} color="bg-yellow-100"/>
                        <StatCard title="Surge Multiplier" value={`${stats.active_surge_multiplier.toFixed(1)}x`} icon={<FiTrendingUp size={24} className="text-purple-500"/>} color="bg-purple-100"/>
                    </div>

                    {/* Charts & Map */}
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-8">
                        <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-lg font-semibold mb-4">Live Driver Locations</h2>
                            <div className="h-96 rounded-lg overflow-hidden">
                                <MapContainer center={CAMPUS_LOCATION} zoom={13} style={{ height: '100%', width: '100%' }}>
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    {driverLocations.map(driver => (
                                        <Marker key={driver.driver_id} position={[driver.latitude, driver.longitude]}>
                                            <Popup>Driver ID: {driver.driver_id}</Popup>
                                        </Marker>
                                    ))}
                                </MapContainer>
                            </div>
                        </div>
                        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-lg font-semibold mb-4">Bookings by Status</h2>
                            <ResponsiveContainer width="100%" height={384}>
                                <PieChart>
                                    <Pie data={bookingStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label>
                                        {bookingStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    
                    {/* Recent Bookings Table */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                         <h2 className="text-lg font-semibold mb-4">Recent Bookings</h2>
                         <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fare</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {stats.recent_bookings.map(b => (
                                        <tr key={b.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{b.id}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.student_id}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{b.destination}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{b.total_fare.toFixed(2)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(b.status)}`}>
                                                    {b.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                    </div>
                </main>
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