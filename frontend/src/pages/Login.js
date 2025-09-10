// src/components/Login.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { login, register, getCurrentUser } from '../api';
import { FiUser, FiLock, FiLogIn, FiUserPlus } from 'react-icons/fi';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            navigateBasedOnRole(localStorage.getItem('role'));
        }
    }, [navigate]);

    const navigateBasedOnRole = (userRole) => {
        if (userRole === 'student') navigate('/student');
        else if (userRole === 'driver') navigate('/driver');
        else if (userRole === 'admin') navigate('/admin');
    };

    const handleAuthSuccess = async (token) => {
        localStorage.setItem('token', token);
        try {
            const userData = await getCurrentUser();
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('role', userData.role);
            localStorage.setItem('userId', userData.id);
            navigateBasedOnRole(userData.role);
        } catch (error) {
            toast.error("Could not fetch user details. Please log in again.");
            localStorage.clear();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isLogin) {
                const data = await login(username, password);
                toast.success('Logged in successfully!');
                await handleAuthSuccess(data.access_token);
            } else {
                if (!username || !password) {
                    toast.error('Username and password are required for registration.');
                    setLoading(false);
                    return;
                }
                await register({
                    username,
                    password,
                    role,
                    email: `${username}@example.com` // Placeholder email
                });
                toast.success('Registration successful! Logging you in...');
                const data = await login(username, password);
                await handleAuthSuccess(data.access_token);
            }
        } catch (error) {
            toast.error(error.detail || 'An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Toaster position="top-center" reverseOrder={false} />
            <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans">
                <div className="relative w-full max-w-md mx-4">
                    <div className="absolute top-0 left-0 w-full h-full bg-blue-500 rounded-lg shadow-2xl transform -rotate-6"></div>
                    <div className="relative bg-white p-8 rounded-lg shadow-2xl z-10">
                        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Campus Ride</h1>
                        <p className="text-center text-gray-500 mb-6">Your On-Campus Transport Solution</p>
                        
                        <div className="flex justify-center mb-6 border-b-2 border-gray-200">
                            <button 
                                className={`w-1/2 py-3 text-center font-semibold transition-colors duration-300 ${isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                                onClick={() => setIsLogin(true)}
                            >
                                Login
                            </button>
                            <button 
                                className={`w-1/2 py-3 text-center font-semibold transition-colors duration-300 ${!isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                                onClick={() => setIsLogin(false)}
                            >
                                Register
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="relative">
                                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    type="text"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                            
                            <div className="relative">
                                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            
                            {!isLogin && (
                                <div className="relative">
                                    <select
                                        className="w-full py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                    >
                                        <option value="student">I am a Student</option>
                                        <option value="driver">I am a Driver</option>
                                    </select>
                                </div>
                            )}
                            
                            <button
                                className={`w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition-transform duration-150 ease-in-out active:scale-95 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? 'Processing...' : isLogin ? <><FiLogIn /> Sign In</> : <><FiUserPlus /> Register</>}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Login;