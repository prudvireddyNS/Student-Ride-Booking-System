export const PopularDestinations = () => {
  const destinations = ['Library', 'Cafeteria', 'Sports Complex', 'Auditorium'];

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-lg font-semibold mb-2">Popular Destinations</h3>
      <ul className="list-disc list-inside">
        {destinations.map((dest, idx) => (
          <li key={idx} className="text-gray-700 py-1">{dest}</li>
        ))}
      </ul>
    </div>
  );
};
