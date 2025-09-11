import React from 'react';

const NotificationsPanel = ({ notifications }) => (
  <div className="p-4">
    <h2 className="text-xl font-bold mb-4">Notifications</h2>
    {notifications.length === 0 ? (
      <p>No new notifications.</p>
    ) : (
      <ul className="space-y-2">
        {notifications.map((note, index) => (
          <li
            key={index}
            className="border p-3 rounded shadow bg-gray-50"
          >
            <p>{note.message}</p>
            <small className="text-gray-500">{note.time}</small>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default NotificationsPanel;
