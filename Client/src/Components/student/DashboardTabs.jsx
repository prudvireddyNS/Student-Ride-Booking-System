import React from 'react'
import { ArrowLeft, MapPin, Users, Clock, Star, Bell, Car, Calendar, CreditCard, Navigation, Phone, MessageCircle } from 'lucide-react';
const DashboardTabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'book', name: 'Book Ride', icon: Car },
    { id: 'tracking', name: 'Track Ride', icon: Navigation },
    { id: 'history', name: 'My Rides', icon: Calendar },
    { id: 'notifications', name: 'Notifications', icon: Bell }
  ];
  return (
    <div className="mb-8">
      <nav className="flex space-x-8">
        {tabs.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === id
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default DashboardTabs