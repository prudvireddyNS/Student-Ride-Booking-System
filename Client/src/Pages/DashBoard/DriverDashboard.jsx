import React, { useState } from 'react';

// Import all sub-components
import DriverHeader from '../../Components/drivers/DriverHeader';
import OnlineStatusToggle from '../../Components/drivers/OnlineStatusToggle';
import NavigationTabs from '../../Components/drivers/NavigationTabs';
import RideRequestsList from '../../Components/drivers/RideRequestsList';
import ActiveRideDetails from '../../Components/drivers/ActiveRideDetails';
import EarningsOverview from '../../Components/drivers/EarningsOverview';
import PerformanceStats from '../../Components/drivers/PerformanceStats';
import RideHistoryList from '../../Components/drivers/RideHistoryList';

const DriverDashboard = ({ onBack }) => {
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState('requests');
  const [currentRide, setCurrentRide] = useState(null);

  const rideRequests = [
    { id: 1, studentName: 'Priya Sharma', pickup: 'Main Gate', destination: 'Tirupati Temple', fare: '₹200', distance: '45 km', estimatedTime: '1h 15min', students: 1 },
    { id: 2, studentName: 'Rahul Kumar + 2 others', pickup: 'Hostel Block A', destination: 'Railway Station', fare: '₹240', distance: '12 km', estimatedTime: '25min', students: 3 },
    { id: 3, studentName: 'Sneha Reddy', pickup: 'Library', destination: 'City Center Mall', fare: '₹120', distance: '8 km', estimatedTime: '20min', students: 1 },
  ];

  const completedRides = [
    { id: 1, studentName: 'Alex Johnson', destination: 'Tirupati Temple', fare: '₹200', rating: 5, date: '2025-01-14' },
    { id: 2, studentName: 'Maya Patel', destination: 'Railway Station', fare: '₹80', rating: 4, date: '2025-01-14' },
    { id: 3, studentName: 'Arjun Singh', destination: 'Airport', fare: '₹300', rating: 5, date: '2025-01-13' },
  ];

  const earnings = { today: 580, week: 3240, month: 12580, totalRides: 47, rating: 4.8 };

  const handleAcceptRide = (rideId) => {
    const ride = rideRequests.find(r => r.id === rideId);
    setCurrentRide({ ...ride, status: 'accepted', acceptedAt: new Date().toLocaleTimeString() });
    setActiveTab('active');
  };

  const handleRejectRide = (rideId) => console.log('Rejected ride:', rideId);
  const toggleOnlineStatus = () => setIsOnline(!isOnline);

  return (
    <div className="min-h-screen bg-gray-50">
      <DriverHeader onBack={onBack} driverName="Ravi Kumar" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OnlineStatusToggle isOnline={isOnline} onToggle={toggleOnlineStatus} />
        <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {activeTab === 'requests' && (
          <RideRequestsList
            isOnline={isOnline}
            rideRequests={rideRequests}
            onAccept={handleAcceptRide}
            onReject={handleRejectRide}
          />
        )}
        {activeTab === 'active' && <ActiveRideDetails currentRide={currentRide} />}
        {activeTab === 'earnings' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <EarningsOverview earnings={earnings} />
              <div className="bg-gray-100 h-64 rounded-xl flex items-center justify-center">
                <p className="text-gray-500">Earnings chart will be displayed here</p>
              </div>
            </div>
            <div className="space-y-6">
              <PerformanceStats rating={earnings.rating} />
            </div>
          </div>
        )}
        {activeTab === 'history' && <RideHistoryList completedRides={completedRides} />}
      </div>
    </div>
  );
};

export default DriverDashboard;
