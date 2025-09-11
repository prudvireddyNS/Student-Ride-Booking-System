import React, { useState } from 'react';
import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';


const RideRequestsList = ({ isOnline, rideRequests, onAccept, onReject }) => (
  <div className="space-y-6">
    {!isOnline && (
      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
        <p className="text-yellow-800 font-medium">
          You're offline! Go online to start receiving ride requests.
        </p>
      </div>
    )}
    {isOnline && rideRequests.length === 0 && (
      <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 text-center">
        <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No ride requests</h3>
        <p className="text-gray-600">Stay online and ride requests will appear here</p>
      </div>
    )}
    {isOnline && rideRequests.map((request) => (
      <div key={request.id} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{request.studentName}</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>From: {request.pickup}</span>
                </p>
                <p className="flex items-center space-x-1">
                  <Navigation className="w-4 h-4" />
                  <span>To: {request.destination}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600">{request.fare}</div>
            <div className="text-sm text-gray-600">{request.distance}</div>
          </div>
        </div>
        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl mb-4">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{request.estimatedTime}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{request.students} student{request.students > 1 ? 's' : ''}</span>
            </span>
          </div>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => onAccept(request.id)}
            className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
          >
            Accept Ride
          </button>
          <button
            onClick={() => onReject(request.id)}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
          >
            Decline
          </button>
        </div>
      </div>
    ))}
  </div>
);

export default RideRequestsList