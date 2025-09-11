// src/App.jsx or Routes.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import StudentDashboard from './Pages/DashBoard/StudentDashboard';
import DriverDashboard from './Pages/DashBoard/DriverDashboard';
import CampusDashboard from './Pages/DashBoard/CampusDashBoard';
import LandingPage from './pages/LandingPage'; // Create this component

const App = () => {
  const token = localStorage.getItem('token'); // Check if logged in
  const role = localStorage.getItem('role');   // Store role on login

  const PrivateRoute = ({ children }) => {
    return token ? children : <Navigate to="/login" />;
  };

  // Redirect logged-in users from root to respective dashboard
  const RedirectToDashboard = () => {
    if (!token) return <LandingPage />;
    switch (role) {
      case 'student':
        return <Navigate to="/students/dashboard" />;
      case 'admin':
        return <Navigate to="/admin/dashboard" />;
      case 'driver':
        return <Navigate to="/drivers/dashboard" />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <Routes>
      <Route path="/" element={<RedirectToDashboard />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/students/dashboard"
        element={<PrivateRoute><StudentDashboard /></PrivateRoute>}
      />
      <Route
        path="/admin/dashboard"
        element={<PrivateRoute><CampusDashboard /></PrivateRoute>}
      />
      <Route
        path="/drivers/dashboard"
        element={<PrivateRoute><DriverDashboard /></PrivateRoute>}
      />
    </Routes>
  );
};

export default App;
