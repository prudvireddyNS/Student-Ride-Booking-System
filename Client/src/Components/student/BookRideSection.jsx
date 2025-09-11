import React from 'react'
import { ArrowLeft, MapPin, Users, Clock, Star, Bell, Car, Calendar, CreditCard, Navigation, Phone, MessageCircle } from 'lucide-react';
const BookRideSection = ({ state, handlers, data }) => {
  const { destination, rideType, rideTime, scheduledTime } = state;
  const { setDestination, setRideType, setRideTime, setScheduledTime } = handlers;
  const { sharedRideSuggestions, getFareEstimate } = data;

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Book Your Ride</h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Where are you going?
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <select 
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select destination</option>
                  <option value="Tirupati Temple">Tirupati Temple</option>
                  <option value="Railway Station">Railway Station</option>
                  <option value="City Center Mall">City Center Mall</option>
                  <option value="Bus Station">Bus Station</option>
                  <option value="Airport">Airport</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ride Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setRideType('solo')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    rideType === 'solo'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Car className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-semibold">Solo Ride</div>
                  <div className="text-sm text-gray-600">Just you</div>
                </button>
                <button
                  onClick={() => setRideType('shared')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    rideType === 'shared'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Users className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-semibold">Shared Ride</div>
                  <div className="text-sm text-gray-600">Split costs</div>
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                When do you want to leave?
              </label>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button
                  onClick={() => setRideTime('now')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    rideTime === 'now'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Clock className="w-6 h-6 mx-auto mb-2" />
                  <div className="font-semibold">Now</div>
                </button>
                <button
                  onClick={() => setRideTime('later')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    rideTime === 'later'
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Calendar className="w-6 h-6 mx-auto mb-2" />
                  <div className="font-semibold">Schedule</div>
                </button>
              </div>
              {rideTime === 'later' && (
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>
            {destination && (
              <div className="bg-gray-50 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="w-5 h-5 text-gray-600" />
                    <span className="font-medium text-gray-900">Estimated Fare:</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    ₹{getFareEstimate(destination, rideType)}
                  </div>
                </div>
                {rideType === 'shared' && (
                  <p className="text-sm text-green-600 mt-2">
                    💰 You'll save ₹{getFareEstimate(destination, 'solo') - getFareEstimate(destination, 'shared')} by sharing!
                  </p>
                )}
              </div>
            )}
            <button 
              disabled={!destination}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Book Ride
            </button>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">🤝 Join Others</h3>
          <div className="space-y-4">
            {sharedRideSuggestions.map((suggestion, index) => (
              <div key={index} className="p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{suggestion.destination}</h4>
                  <span className="text-green-600 font-semibold">Save {suggestion.savings}</span>
                </div>
                <div className="text-sm text-gray-600">
                  <p>{suggestion.students} students • {suggestion.time}</p>
                </div>
                <button className="mt-2 text-green-600 text-sm font-medium hover:text-green-700">
                  Join ride →
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Stats</h3>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Rides</span>
              <span className="font-semibold">24</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Money Saved</span>
              <span className="font-semibold text-green-600">₹480</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Rating</span>
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="font-semibold">4.8</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookRideSection