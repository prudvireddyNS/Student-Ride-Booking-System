import React, { useState } from 'react';
import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';


const OnlineStatusToggle = ({ isOnline, onToggle }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-full ${isOnline ? 'bg-green-100' : 'bg-gray-100'}`}>
          <Car className={`w-8 h-8 ${isOnline ? 'text-green-600' : 'text-gray-500'}`} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            You are {isOnline ? 'Online' : 'Offline'}
          </h3>
          <p className="text-gray-600">
            {isOnline ? 'Ready to accept rides' : 'Go online to start receiving ride requests'}
          </p>
        </div>
      </div>
      <button
        onClick={onToggle}
        className="flex items-center space-x-2"
      >
        {isOnline ? (
          <ToggleRight className="w-12 h-12 text-green-500" />
        ) : (
          <ToggleLeft className="w-12 h-12 text-gray-400" />
        )}
      </button>
    </div>
  </div>
);


export default OnlineStatusToggle