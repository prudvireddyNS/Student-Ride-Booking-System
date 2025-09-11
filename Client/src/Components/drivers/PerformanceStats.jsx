import React, { useState } from 'react';
import { ArrowLeft, Car, MapPin, Users, Clock, Star, Bell, DollarSign, Navigation, Phone, MessageCircle, ToggleLeft, ToggleRight, Calendar } from 'lucide-react';


const PerformanceStats = ({ rating }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance</h3>
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-gray-600">Rating</span>
        <div className="flex items-center space-x-1">
          <Star className="w-5 h-5 text-yellow-500 fill-current" />
          <span className="font-semibold">{rating}</span>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-gray-600">Acceptance Rate</span>
        <span className="font-semibold">94%</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-gray-600">Completion Rate</span>
        <span className="font-semibold">98%</span>
      </div>
    </div>
  </div>
);

export default PerformanceStats