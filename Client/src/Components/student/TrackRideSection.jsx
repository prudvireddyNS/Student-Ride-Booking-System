import React from 'react'
import { ArrowLeft, MapPin, Users, Clock, Star, Bell, Car, Calendar, CreditCard, Navigation, Phone, MessageCircle } from 'lucide-react';
const TrackRideSection = ({ currentRide }) => (
  <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Track Your Ride</h2>
    <div className="bg-blue-50 p-6 rounded-xl mb-8 border border-blue-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-600 p-3 rounded-full">
            <Car className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{currentRide.driver}</h3>
            <p className="text-gray-600">{currentRide.vehicle}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Arriving in</p>
          <p className="text-2xl font-bold text-blue-600">{currentRide.estimatedTime}</p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex space-x-4">
          <button className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
            <Phone className="w-4 h-4" />
            <span>Call</span>
          </button>
          <button className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
            <MessageCircle className="w-4 h-4" />
            <span>Chat</span>
          </button>
        </div>
        <div className="text-sm">
          <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
            Driver is on the way
          </span>
        </div>
      </div>
    </div>
    <div className="bg-gray-200 h-96 rounded-xl flex items-center justify-center mb-6">
      <div className="text-center">
        <MapPin className="w-12 h-12 text-gray-500 mx-auto mb-2" />
        <p className="text-gray-600">Live Map Tracking</p>
        <p className="text-sm text-gray-500">Driver location will be shown here</p>
      </div>
    </div>
    <div className="bg-gray-50 p-6 rounded-xl">
      <h4 className="font-semibold text-gray-900 mb-4">Trip Progress</h4>
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <div className="bg-green-500 w-4 h-4 rounded-full"></div>
          <div>
            <p className="font-medium">Ride Confirmed</p>
            <p className="text-sm text-gray-600">3:25 PM</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-blue-500 w-4 h-4 rounded-full"></div>
          <div>
            <p className="font-medium">Driver Assigned</p>
            <p className="text-sm text-gray-600">3:26 PM</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-yellow-500 w-4 h-4 rounded-full animate-pulse"></div>
          <div>
            <p className="font-medium">Driver On The Way</p>
            <p className="text-sm text-gray-600">3:28 PM</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-gray-300 w-4 h-4 rounded-full"></div>
          <div>
            <p className="font-medium text-gray-500">Trip Started</p>
            <p className="text-sm text-gray-500">Waiting...</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default TrackRideSection