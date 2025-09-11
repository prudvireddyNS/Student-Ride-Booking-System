import React from 'react';

const LiveMonitoring = ({ activeRides }) => (
  <div className="p-4">
    <h2 className="text-xl font-bold mb-4">Live Ride Monitoring</h2>
    {activeRides.length === 0 ? (
      <p>No active rides currently.</p>
    ) : (
      <div className="space-y-3">
        {activeRides.map((ride) => (
          <div
            key={ride.id}
            className="border p-3 rounded shadow flex justify-between items-center"
          >
            <div>
              <p><strong>{ride.studentName}</strong></p>
              <p>{ride.pickup} → {ride.drop}</p>
              <p>Status: {ride.status}</p>
            </div>
            <div>
              <p className="font-semibold">ETA: {ride.eta} mins</p>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default LiveMonitoring;
