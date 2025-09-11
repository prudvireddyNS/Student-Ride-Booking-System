import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Users, Building2, MapPin, Star, Shield } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    // Save the selected role in localStorage for login
    localStorage.setItem('selectedRole', role);
    navigate('/login'); // Redirect to login page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="container mx-auto px-6 py-8">
        <div className="flex items-center space-x-2">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">RideMatch</h1>
        </div>
      </header>

      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Smart Campus Transportation
            <span className="text-blue-600"> Made Simple</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Connect students with verified drivers for safe, affordable rides around campus and to popular destinations.
          </p>

          {/* Feature highlights */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <MapPin className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Live Tracking</h3>
              <p className="text-gray-600">Track your ride in real-time with precise location updates</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <Users className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Sharing</h3>
              <p className="text-gray-600">Share rides with fellow students to save money</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <Shield className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Verified Drivers</h3>
              <p className="text-gray-600">All drivers are campus-approved and rated by students</p>
            </div>
          </div>
        </div>

        {/* Role Selection */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-4">Choose Your Role</h3>
          <p className="text-center text-gray-600 mb-12 text-lg">Select how you'd like to use RideMatch</p>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Student Card */}
            <div 
              onClick={() => handleRoleSelect('student')}
              className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer group"
            >
              <div className="bg-blue-100 p-4 rounded-2xl w-fit mx-auto mb-6 group-hover:bg-blue-200 transition-colors">
                <Users className="w-12 h-12 text-blue-600" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 text-center mb-4">Student</h4>
              <p className="text-gray-600 text-center mb-6 leading-relaxed">
                Book rides, share costs, and track your journey in real-time.
              </p>
            </div>

            {/* Driver Card */}
            <div 
              onClick={() => handleRoleSelect('driver')}
              className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:border-green-200 transition-all cursor-pointer group"
            >
              <div className="bg-green-100 p-4 rounded-2xl w-fit mx-auto mb-6 group-hover:bg-green-200 transition-colors">
                <Car className="w-12 h-12 text-green-600" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 text-center mb-4">Driver</h4>
              <p className="text-gray-600 text-center mb-6 leading-relaxed">
                Accept ride requests, earn money, and provide safe transportation for students.
              </p>
            </div>

            {/* Campus Admin Card */}
            <div 
              onClick={() => handleRoleSelect('campus')}
              className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl hover:border-purple-200 transition-all cursor-pointer group"
            >
              <div className="bg-purple-100 p-4 rounded-2xl w-fit mx-auto mb-6 group-hover:bg-purple-200 transition-colors">
                <Building2 className="w-12 h-12 text-purple-600" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 text-center mb-4">Campus Admin</h4>
              <p className="text-gray-600 text-center mb-6 leading-relaxed">
                Monitor rides, manage drivers, and ensure safe transportation for all students.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Car className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold">RideMatch</h3>
          </div>
          <p className="text-gray-400">Safe, Smart, and Social Campus Transportation</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
