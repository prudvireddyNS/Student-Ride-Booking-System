import React from 'react';
import { BarChart3, MapPin, TrendingUp, MessageSquare } from 'lucide-react';

const tabs = [
  { id: 'overview', name: 'Overview', icon: BarChart3 },
  { id: 'monitoring', name: 'Live Monitoring', icon: MapPin },
  { id: 'analytics', name: 'Analytics', icon: TrendingUp },
  { id: 'notifications', name: 'Send Notifications', icon: MessageSquare }
];

const CampusNavTabs = ({ activeTab, setActiveTab }) => (
  <nav className="flex space-x-8 mb-8">
    {tabs.map(({ id, name, icon: Icon }) => (
      <button
        key={id}
        onClick={() => setActiveTab(id)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
          activeTab === id
            ? 'bg-purple-600 text-white shadow-lg'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        }`}
      >
        <Icon className="w-5 h-5" />
        <span>{name}</span>
      </button>
    ))}
  </nav>
);

export default CampusNavTabs;
