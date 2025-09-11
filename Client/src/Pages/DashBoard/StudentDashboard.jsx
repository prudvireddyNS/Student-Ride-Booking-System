// src/pages/Dashboards/Student/StudentDashboard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardTabs from '../../Components/Student/DashboardTabs';
import DashboardHeader from '../../Components/Student/DashboardHeader';
import BookRideSection from '../../Components/Student/BookRideSection';
import MyRidesSection from '../../Components/Student/MyRidesSection';
import NotificationsSection from '../../Components/Student/NotificationsSection';
import TrackRideSection from '../../Components/Student/TrackRideSection';

import { ArrowLeft, MapPin, Users, Clock, Star, Bell, Car, Calendar, CreditCard, Navigation, Phone, MessageCircle } from 'lucide-react';
const StudentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('book');
  const [rideType, setRideType] = useState('solo');
  const [destination, setDestination] = useState('');
  const [rideTime, setRideTime] = useState('now');
  const [scheduledTime, setScheduledTime] = useState('');

  // Sample data
  const currentRide = {
    driver: 'Ravi Kumar',
    vehicle: 'AP 09 CD 1234',
    status: 'on-the-way',
    estimatedTime: '8 min',
    phone: '+91 98765 43210'
  };

  const rideHistory = [
    { id: 1, destination: 'Tirupati Temple', date: '2025-01-14', fare: '₹200', driver: 'Ravi Kumar', rating: 5, status: 'completed' },
    { id: 2, destination: 'Railway Station', date: '2025-01-12', fare: '₹80', driver: 'Suresh', rating: 4, status: 'completed' },
    { id: 3, destination: 'City Center Mall', date: '2025-01-10', fare: '₹120', driver: 'Mahesh', rating: 5, status: 'completed' },
  ];

  const notifications = [
    { id: 1, message: 'Your ride to Tirupati is confirmed! Driver will arrive in 10 minutes.', time: '2 mins ago', type: 'success' },
    { id: 2, message: '3 students are also going to Railway Station at 7 PM - Join them to save ₹30!', time: '1 hour ago', type: 'info' },
    { id: 3, message: 'Rate your last ride with Ravi Kumar', time: '2 hours ago', type: 'reminder' },
  ];

  const sharedRideSuggestions = [
    { destination: 'Tirupati Temple', students: 3, time: '7:00 PM', savings: '₹60' },
    { destination: 'Railway Station', students: 2, time: '8:30 AM', savings: '₹40' },
  ];

  // Helpers
  const getFareEstimate = (dest, type) => {
    const baseFares = {
      'Tirupati Temple': 200,
      'Railway Station': 80,
      'City Center Mall': 120,
      'Bus Station': 60,
      'Airport': 300
    };
    const baseFare = baseFares[dest] || 100;
    return type === 'shared' ? Math.floor(baseFare * 0.6) : baseFare;
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success': return 'border-green-200 bg-green-50 text-green-800';
      case 'info': return 'border-blue-200 bg-blue-50 text-blue-800';
      case 'reminder': return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      default: return 'border-gray-200 bg-gray-50 text-gray-800';
    }
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'book':
        return (
          <BookRideSection
            state={{ destination, rideType, rideTime, scheduledTime }}
            handlers={{ setDestination, setRideType, setRideTime, setScheduledTime }}
            data={{ sharedRideSuggestions, getFareEstimate }}
          />
        );
      case 'tracking':
        return <TrackRideSection currentRide={currentRide} />;
      case 'history':
        return <MyRidesSection rideHistory={rideHistory} />;
      case 'notifications':
        return <NotificationsSection notifications={notifications} getNotificationColor={getNotificationColor} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader onBack={() => navigate(-1)} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        {renderActiveTab()}
      </div>
    </div>
  );
};

export default StudentDashboard;
