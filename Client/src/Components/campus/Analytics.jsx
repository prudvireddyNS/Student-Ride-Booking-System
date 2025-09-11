import React from 'react';

const Analytics = ({ earningsData, completedRides }) => (
  <div className="p-4">
    <h2 className="text-xl font-bold mb-4">Performance Analytics</h2>
    <div className="grid grid-cols-2 gap-4">
      <div className="border p-3 rounded shadow">
        <p className="font-semibold">Total Earnings</p>
        <p className="text-lg">${earningsData.total}</p>
      </div>
      <div className="border p-3 rounded shadow">
        <p className="font-semibold">Rides Completed</p>
        <p className="text-lg">{completedRides}</p>
      </div>
    </div>
    {/* Add more charts or stats here if needed */}
  </div>
);

export default Analytics;
