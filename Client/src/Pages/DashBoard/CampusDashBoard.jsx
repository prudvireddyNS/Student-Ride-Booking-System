// src/Pages/DashBoard/CampusDashboard.jsx
import React, { useState } from 'react';
import LiveMonitoring from '../../Components/campus/LiveMonitoring';
import Analytics from '../../Components/campus/Analytics';
import NotificationsPanel from '../../Components/campus/NotificationsPanel';
import OverviewStats from '../../Components/campus/OverviewStats';
import { PopularDestinations } from '../../Components/campus/PopularDestinations';
import RecentAlerts from '../../Components/campus/RecentAlerts';

const CampusDashboard = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('live');

  // Dummy data for components
  const activeRides = [
    { id: 1, studentName: 'Vinit Kumar', pickup: 'MBU', drop: 'Tirupati', status: 'On Way', eta: 25 },
    { id: 2, studentName: 'Prudvi', pickup: 'MBU', drop: 'Railway Station', status: 'Waiting', eta: 10 },
  ];

  const earningsData = { total: 450 };
  const completedRides = 12;
  const notifications = [
    { message: 'Holiday rush starting tomorrow', time: '2 hours ago' },
    { message: 'New driver registered', time: '1 day ago' },
  ];

  // Props for OverviewStats
  const totalRides = activeRides.length;
  const totalStudents = 150; // example
  const totalEarnings = earningsData.total;

  const renderTabContent = () => {
    switch (activeTab) {
      case 'live':
        return <LiveMonitoring activeRides={activeRides} />;
      case 'analytics':
        return <Analytics earningsData={earningsData} completedRides={completedRides} />;
      case 'notifications':
        return <NotificationsPanel notifications={notifications} />;
      case 'overview':
        return (
          <div className="space-y-6">
            <OverviewStats
              totalRides={totalRides}
              totalStudents={totalStudents}
              totalEarnings={totalEarnings}
            />
            <RecentAlerts />
            <PopularDestinations />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4 flex items-center justify-between">
        <button onClick={onBack} className="text-blue-600 font-semibold">Back</button>
        <h1 className="text-2xl font-bold">Campus Dashboard</h1>
      </header>

      {/* Tabs */}
      <div className="flex space-x-4 p-4 bg-gray-50 shadow">
        <button
          className={`px-4 py-2 rounded ${activeTab === 'live' ? 'bg-blue-600 text-white' : 'bg-white'}`}
          onClick={() => setActiveTab('live')}
        >
          Live Monitoring
        </button>
        <button
          className={`px-4 py-2 rounded ${activeTab === 'analytics' ? 'bg-blue-600 text-white' : 'bg-white'}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
        <button
          className={`px-4 py-2 rounded ${activeTab === 'notifications' ? 'bg-blue-600 text-white' : 'bg-white'}`}
          onClick={() => setActiveTab('notifications')}
        >
          Notifications
        </button>
        <button
          className={`px-4 py-2 rounded ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white'}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
      </div>

      {/* Tab content */}
      <div className="p-4">{renderTabContent()}</div>
    </div>
  );
};

export default CampusDashboard;
