import React from 'react'

import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';

const RideHistoryList = ({ completedRides }) => (
  <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Ride History</h2>
    <div className="space-y-6">
      {completedRides.map((ride) => (
        <div key={ride.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="bg-gray-100 p-3 rounded-full">
                <Users className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{ride.studentName}</h3>
                <p className="text-gray-600">{ride.destination} • {ride.date}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">{ride.fare}</p>
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < ride.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
              Completed
            </span>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View Details
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default RideHistoryList