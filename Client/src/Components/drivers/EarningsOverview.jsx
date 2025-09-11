import React, { useState } from 'react';
import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';


const EarningsOverview = ({ earnings }) => (
  <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Earnings Overview</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      <div className="text-center">
        <div className="bg-green-100 p-4 rounded-2xl mb-3">
          <DollarSign className="w-8 h-8 text-green-600 mx-auto" />
        </div>
        <p className="text-2xl font-bold text-gray-900">₹{earnings.today}</p>
        <p className="text-sm text-gray-600">Today</p>
      </div>
      <div className="text-center">
        <div className="bg-blue-100 p-4 rounded-2xl mb-3">
          <Calendar className="w-8 h-8 text-blue-600 mx-auto" />
        </div>
        <p className="text-2xl font-bold text-gray-900">₹{earnings.week}</p>
        <p className="text-sm text-gray-600">This Week</p>
      </div>
      <div className="text-center">
        <div className="bg-purple-100 p-4 rounded-2xl mb-3">
          <DollarSign className="w-8 h-8 text-purple-600 mx-auto" />
        </div>
        <p className="text-2xl font-bold text-gray-900">₹{earnings.month}</p>
        <p className="text-sm text-gray-600">This Month</p>
      </div>
      <div className="text-center">
        <div className="bg-orange-100 p-4 rounded-2xl mb-3">
          <Car className="w-8 h-8 text-orange-600 mx-auto" />
        </div>
        <p className="text-2xl font-bold text-gray-900">{earnings.totalRides}</p>
        <p className="text-sm text-gray-600">Total Rides</p>
      </div>
    </div>
  </div>
);


export default EarningsOverview