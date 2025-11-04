// src/main.jsx (COMPLETE FILE CONTENT)

import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

// Import all view components
import { getToken, removeToken } from './utils/auth';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import CoursePlayer from './CoursePlayer.jsx'; // Renamed App.jsx
import Dashboard from './components/Dashboard.jsx'; // NEW IMPORT

// --- Main App Logic (Handles Auth State and Routing) ---

const MainApp = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(!!getToken());

    const handleLogin = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        removeToken();
        setIsAuthenticated(false);
        // Navigate is handled inside the component logic now, but setting state is essential
    };
    
    // Simple authentication check for protected routes
    const ProtectedRoute = ({ element: Element, ...rest }) => {
        return isAuthenticated ? <Element handleLogout={handleLogout} {...rest} /> : <Navigate to="/login" />;
    };

    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute element={Dashboard} />} />
            <Route path="/course/:courseId" element={<ProtectedRoute element={CoursePlayer} />} />

            {/* Default Route: Redirect to Dashboard if authenticated, else Login */}
            <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        </Routes>
    );
};

// --- Render the Application ---

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            {/* 🛑 CRITICAL: This is the entry point. */}
            <MainApp /> 
        </BrowserRouter>
    </React.StrictMode>,
);