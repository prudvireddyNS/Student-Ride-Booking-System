import React from 'react'

const RecentAlerts = () => {
  const alerts = [
    { message: 'Vehicle maintenance due', time: '1 hour ago' },
    { message: 'New ride requests pending', time: '3 hours ago' },
  ];

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-lg font-semibold mb-2">Recent Alerts</h3>
      <ul>
        {alerts.map((alert, idx) => (
          <li key={idx} className="border-b last:border-b-0 py-2">
            <p className="text-gray-700">{alert.message}</p>
            <p className="text-xs text-gray-400">{alert.time}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentAlerts