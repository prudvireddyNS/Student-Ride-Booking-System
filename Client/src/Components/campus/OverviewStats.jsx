import React from 'react'

const OverviewStats = ({ totalRides, totalStudents, totalEarnings }) => (
  <div className="grid grid-cols-3 gap-4">
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-lg font-semibold text-gray-700">Total Rides</h2>
      <p className="text-2xl font-bold">{totalRides}</p>
    </div>
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-lg font-semibold text-gray-700">Total Students</h2>
      <p className="text-2xl font-bold">{totalStudents}</p>
    </div>
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-lg font-semibold text-gray-700">Total Earnings</h2>
      <p className="text-2xl font-bold">${totalEarnings}</p>
    </div>
  </div>
);

export default OverviewStats