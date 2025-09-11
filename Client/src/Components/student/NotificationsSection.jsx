import React from 'react'
import { ArrowLeft, MapPin, Users, Clock, Star, Bell, Car, Calendar, CreditCard, Navigation, Phone, MessageCircle } from 'lucide-react';
const NotificationsSection = ({ notifications, getNotificationColor }) => (
  <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Notifications</h2>
    <div className="space-y-4">
      {notifications.map((notification) => (
        <div 
          key={notification.id} 
          className={`p-4 rounded-xl border ${getNotificationColor(notification.type)}`}
        >
          <div className="flex justify-between items-start">
            <p className="font-medium pr-4">{notification.message}</p>
            <span className="text-sm opacity-75 whitespace-nowrap">{notification.time}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default NotificationsSection