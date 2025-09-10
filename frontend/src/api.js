// src/api.js

const API_URL = 'http://localhost:8000';

// A helper function to handle API requests
const request = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };
    
    // Handle FormData separately
    if (options.body instanceof FormData) {
        delete headers['Content-Type']; // Browser will set it with boundary
    } else if (options.body) {
        config.body = JSON.stringify(options.body);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);

        if (!response.ok) {
            const errorData = await response.json();
            // Create an error object that includes status and detail
            const error = new Error(errorData.detail || `HTTP error! status: ${response.status}`);
            error.status = response.status;
            error.detail = errorData.detail;
            throw error;
        }

        // Handle responses with no content
        if (response.status === 204) {
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error(`API call failed for endpoint: ${endpoint}`, error);
        throw error; // Re-throw the error to be caught by the calling component
    }
};

// Authentication
export const login = (username, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    return request('/token', { method: 'POST', body: formData });
};

export const register = (userData) => {
    return request('/users/', { method: 'POST', body: userData });
};

// User Info
export const getCurrentUser = () => request('/users/me/');
export const getUserById = (userId) => request(`/users/${userId}`);
export const updateUser = (userId, updateData) => {
    return request(`/users/${userId}`, { method: 'PUT', body: updateData });
};

// Bookings
export const getFareEstimate = (estimateData) => {
    return request('/bookings/estimate/', { method: 'POST', body: estimateData });
};
export const createBooking = (bookingData) => {
    return request('/bookings/', { method: 'POST', body: bookingData });
};
export const getActiveBookingForUser = (userId) => request(`/bookings/active/${userId}`);
export const getActiveBookingForDriver = (driverId) => request(`/bookings/driver/${driverId}/active`);
export const getRequestedBookings = () => request('/bookings/requested/');
export const updateBooking = (bookingId, updateData) => {
    return request(`/bookings/${bookingId}`, { method: 'PUT', body: updateData });
};
export const acceptBooking = (bookingId) => {
    return request(`/bookings/${bookingId}/accept`, { method: 'PUT' });
};
export const rateBooking = (bookingId, rating, feedback) => {
    return request(`/bookings/${bookingId}/rating?rating=${rating}&feedback=${encodeURIComponent(feedback)}`, { method: 'PUT' });
};

// History
export const getStudentHistory = (studentId) => request(`/bookings/student/${studentId}/history`);
export const getDriverHistory = (driverId) => request(`/bookings/driver/${driverId}/history`);

// Driver specific
export const getDriverEarnings = (driverId) => request(`/drivers/${driverId}/earnings`);

// Admin specific
export const getDashboardStats = () => request('/admin/dashboard/stats/');
export const getDriverLocations = () => request('/admin/drivers/locations/');