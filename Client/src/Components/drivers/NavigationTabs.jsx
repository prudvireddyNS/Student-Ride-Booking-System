import React, { useState } from 'react';
import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';


const NavigationTabs = ({ activeTab, onTabChange }) => (
  <div className="mb-8">
    <nav className="flex space-x-8">
      {[
        { id: 'requests', name: 'Ride Requests', icon: Bell },
        { id: 'active', name: 'Active Ride', icon: Navigation },
        { id: 'earnings', name: 'Earnings', icon: DollarSign },
        { id: 'history', name: 'Ride History', icon: Clock }
      ].map(({ id, name, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onTabChange(id)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
            activeTab === id
              ? 'bg-green-600 text-white shadow-lg'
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

export default NavigationTabs