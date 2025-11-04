// src/components/Dashboard.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getToken } from '../utils/auth';

const Dashboard = ({ handleLogout }) => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCourses = async () => {
            const token = getToken();
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch('http://localhost:8000/api/courses', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    // Handle 401 Unauthorized or other errors
                    if (response.status === 401) {
                         // Token expired/invalid, force re-login
                        navigate('/login'); 
                        return;
                    }
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                setCourses(data);
            } catch (e) {
                console.error("Failed to fetch courses:", e);
                setError("Failed to load courses. Please try logging in again.");
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, [navigate]);

    const handleCourseClick = (courseId) => {
        // Navigate to the CoursePlayer, passing the ID in the URL
        navigate(`/course/${courseId}`);
    };

    if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Loading Courses...</div>;
    if (error) return <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>Error: {error}</div>;

    return (
        <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #007bff', paddingBottom: '15px', marginBottom: '30px' }}>
                <h1 style={{ color: '#007bff', margin: 0 }}>🧠 Upskiller Dashboard</h1>
                <button 
                    onClick={handleLogout} 
                    style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px' }}
                >
                    Log Out
                </button>
            </header>

            <h2>Your Learning Paths</h2>
            
            {courses.length === 0 ? (
                <p>No courses available. Start by generating a course!</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                    {courses.map((course) => (
                        <div 
                            key={course.id} 
                            onClick={() => handleCourseClick(course.id)}
                            style={{ 
                                padding: '20px', 
                                border: '1px solid #ccc', 
                                borderRadius: '8px', 
                                cursor: 'pointer', 
                                transition: '0.3s',
                                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                                backgroundColor: course.title.startsWith('AI Generated:') ? '#e9f7ef' : 'white'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)'}
                            onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'}
                        >
                            <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{course.title}</h3>
                            <p style={{ color: '#666', fontSize: '14px' }}>{course.description.substring(0, 100)}...</p>
                            <span style={{ color: '#007bff', fontWeight: 'bold' }}>Start Learning ➡️</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;