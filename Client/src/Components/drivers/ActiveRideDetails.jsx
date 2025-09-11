import React, { useState } from 'react';
import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';


const ActiveRideDetails = ({ currentRide }) => (
  <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
    {!currentRide ? (
      <div className="text-center py-12">
        <Navigation className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Ride</h3>
        <p className="text-gray-600">Accept a ride request to see it here</p>
      </div>
    ) : (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Active Ride</h2>
        <div className="bg-blue-50 p-6 rounded-xl mb-6 border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-600 p-3 rounded-full">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{currentRide.studentName}</h3>
                <p className="text-gray-600">{currentRide.pickup} → {currentRide.destination}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{currentRide.fare}</p>
              <p className="text-sm text-gray-600">{currentRide.distance}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex space-x-4">
              <button className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
                <Phone className="w-4 h-4" />
                <span>Call Student</span>
              </button>
              <button className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
                <MessageCircle className="w-4 h-4" />
                <span>Chat</span>
              </button>
            </div>
            <div className="text-sm">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                Ride Accepted
              </span>
            </div>
          </div>
        </div>
        <div className="bg-gray-200 h-96 rounded-xl flex items-center justify-center mb-6">
          <div className="text-center">
            <Navigation className="w-12 h-12 text-gray-500 mx-auto mb-2" />
            <p className="text-gray-600">Navigation Map</p>
            <p className="text-sm text-gray-500">Route to pickup location</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button className="bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
            Start Trip
          </button>
          <button className="bg-gray-200 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-300 transition-colors">
            Cancel Ride
          </button>
        </div>
      </div>
    )}
  </div>
);

export default ActiveRideDetails