import React, { useState, useEffect } from 'react';
import VideoView from './components/VideoView.jsx';
import QuizView from './components/QuizView.jsx';
// NEW IMPORTS: For handling authentication state and components
import Login from './components/Login.jsx';
import Register from './components/Register.jsx'; // Assuming you have this component
 // Assuming you have this component
// IMPORTANT: You need to create this file 'src/utils/auth.js'
import { getAuthToken, removeAuthToken } from './utils/auth'; 

const CoursePlayer = () => {
    // ----------------------------------------------------
    // NEW STATE: Authentication Management
    // ----------------------------------------------------
    // 1. Check if a token exists in local storage on component load.
    const [token, setToken] = useState(getAuthToken()); 
    
    // 2. Control which UI is shown: 'login' or 'course'.
    const [view, setView] = useState(token ? 'course' : 'login'); 
    
    // ----------------------------------------------------
    // Existing States
    // ----------------------------------------------------
    const [courseData, setCourseData] = useState(null);
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const [loading, setLoading] = useState(false); // Changed default to false, as we only load if logged in
    const [error, setError] = useState(null);

    // Function to handle moving to the next video (remains the same)
    const handleQuizSuccess = () => {
        if (courseData && currentVideoIndex < courseData.videos.length - 1) {
            setCurrentVideoIndex(prevIndex => prevIndex + 1);
        } else if (courseData) {
            alert("✅ Course Complete! This is the end of the MVP course content.");
        }
    };
    
    // Function to run after a successful login in the Login component
    const handleLoginSuccess = () => {
        const newToken = getAuthToken(); // Get the token that Login just saved
        setToken(newToken); // Update state to trigger re-fetch
        setView('course');
    };
    // Function to switch to the register view
    const handleSwitchToRegister = () => {
        setView('register');
    };

    // Function to log out
    const handleLogout = () => {
        removeAuthToken(); // Delete the token from storage
        setToken(null);    // Reset the token state
        setView('login');  // Show the login screen
        setCourseData(null); // Clear course data
    };

    // ----------------------------------------------------
    // UPDATED useEffect: Data Fetching with Token
    // ----------------------------------------------------
    useEffect(() => {
        // Stop execution if we don't have a token (user is not logged in)
        if (!token) {
            setLoading(false);
            return; 
        }

        // ONLY proceed if token exists and view is 'course'
        setLoading(true);
        setError(null);
        
        const courseId = 3; 
        const API_URL = `http://localhost:8000/api/courses/${courseId}`;

        const fetchCourse = async () => {
            try {
                const res = await fetch(API_URL, {
                    method: 'GET',
                    // CRITICAL: Send the token in the Authorization header
                    headers: {
                        'Authorization': `Bearer ${token}` 
                    }
                });
                
                // If the token is invalid or expired, the API returns 401 Unauthorized
                if (res.status === 401) {
                    handleLogout(); // Force user to log out and clear state
                    throw new Error("Session expired. Please log in again.");
                }

                if (!res.ok) {
                    throw new Error(`HTTP error! Status: ${res.status}`);
                }
                
                const data = await res.json();
                
                if (data && data.videos && data.videos.length > 0) {
                    setCourseData(data);
                } else {
                    throw new Error("API returned empty or malformed course data.");
                }

            } catch (err) {
                console.error("Failed to fetch course data:", err);
                setError(err.message || "Failed to load course data.");
            } finally {
                setLoading(false);
            }
        };
        
        fetchCourse();
        
    }, [token]); // This effect now runs only when the 'token' state changes

    // ----------------------------------------------------
    // CONDITIONAL RENDER CHECK (The Middleware/Routing)
    // ----------------------------------------------------
    // Inside the conditional rendering block in CoursePlayer.jsx:
    if (!token) {
        if (view === 'register') {
            return (
                <Register 
                    onSwitchToLogin={() => setView('login')} // Allows Register component to redirect to login
                />
            );
        }
        
        // Default case: show the Login screen and a link to Register
        return (
            <div>
                <Login onLoginSuccess={handleLoginSuccess} />
                <p style={{textAlign: 'center', marginTop: '15px'}}>
                    Don't have an account? <button 
                        onClick={handleSwitchToRegister} 
                        style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', padding: 0 }}
                    >
                        Register Here
                    </button>
                </p>
            </div>
        );
    }

    // After this point, we KNOW the user is theoretically logged in (has a token).
    
    if (loading) {
        return <div style={{ padding: '20px' }}>Loading course structure...</div>;
    }

    if (error) {
        return <div style={{ color: 'red', padding: '20px' }}>Error: {error}</div>;
    }

    // Final safety checks before rendering the actual course content
    if (!courseData || !courseData.videos || courseData.videos.length === 0) {
        return <div style={{ padding: '20px' }}>Error: No course videos found or data is corrupted.</div>;
    }
    // ----------------------------------------------------

    // Now it is 100% safe to access courseData.videos
    const currentVideo = courseData.videos[currentVideoIndex];

    return (
        <div className="course-player" style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
                <h1>{courseData.title}</h1>
                <button onClick={handleLogout} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    Log Out
                </button>
            </header>
            
            <p style={{ color: '#666' }}>Progress: {currentVideoIndex + 1} / {courseData.videos.length}</p>
            
            <VideoView 
                youtubeId={currentVideo.youtube_id} 
                title={currentVideo.title} 
            />

            {currentVideo.quiz.length > 0 ? (
                <QuizView 
                    quiz={currentVideo.quiz} 
                    onQuizSuccess={handleQuizSuccess} 
                />
            ) : (
                <p style={{ fontStyle: 'italic' }}>No Mastery Gate quiz available for this video.</p>
            )}
        </div>
    );
};

export default CoursePlayer;