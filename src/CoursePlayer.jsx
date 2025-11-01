import React, { useState, useEffect } from 'react';
import VideoView from './components/VideoView.jsx';
import QuizView from './components/QuizView.jsx';
// NEW IMPORTS: For handling authentication state and components
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Sidebar from './components/SideBar.jsx';
 // Assuming you have this component
// IMPORTANT: You need to create this file 'src/utils/auth.js'
import { getAuthToken, removeAuthToken } from './utils/auth'; 

const CoursePlayer = () => {
    // ----------------------------------------------------
    // NEW STATE: Authentication Management
    // ----------------------------------------------------
    // Auth States
    const [token, setToken] = useState(getAuthToken()); 
    const [view, setView] = useState(token ? 'course' : 'login'); 
    
    // Core Data States
    const [courseData, setCourseData] = useState(null);
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // NEW STATE: Progress Tracking
    const [userProgress, setUserProgress] = useState({}); // Map: {videoId: {is_completed: bool, quiz_score: int}, ...}

    // --- Utility: Find the first incomplete video ---
    const findStartingVideo = (course, progress) => {
        if (!course || !course.videos) return 0;

        for (let i = 0; i < course.videos.length; i++) {
            const video = course.videos[i];
            const videoProgress = progress[video.id];
            
            // If the progress record does not exist OR the video is marked incomplete, start here.
            if (!videoProgress || !videoProgress.is_completed) {
                return i;
            }
        }
        // If all videos are complete, start at the last video index
        return course.videos.length - 1; 
    };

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
        setUserProgress({}); // Clear progress on logout
    };
    
    // --- NEW HANDLER: Submits quiz result and updates UI ---
    const handleQuizSuccessAndSave = async (video_id, score) => {
        const isMastery = score >= 70;

        // 1. Prepare data for the POST request
        const payload = {
            video_id: video_id,
            quiz_score: score,
            is_completed: isMastery 
        };
        
        try {
            const response = await fetch(`http://localhost:8000/api/progress/${video_id}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error("Failed to save progress.");
            
            // 2. Update local state for immediate UI reflection
            setUserProgress(prev => ({
                ...prev,
                [video_id]: { is_completed: isMastery, quiz_score: score }
            }));
            
            // 3. Move to the next video ONLY if mastery was achieved
            if (isMastery) {
                const newIndex = currentVideoIndex + 1;
                if (newIndex < courseData.videos.length) {
                    setCurrentVideoIndex(newIndex);
                    // Alert handled by QuizView, but can add one here if needed
                } else {
                    alert("Congratulations! Course complete!");
                }
            }
        } catch (error) {
            console.error("Progress Save Error:", error);
            alert(`Error saving progress: ${error.message}`);
        }
    };

    //  Video Navigation Handlers
    const handleVideoSelect = (index) => {
        if (index >= 0 && index < courseData.videos.length) {
            setCurrentVideoIndex(index);
        }
    };

    const handleNextVideo = () => {
        if (currentVideoIndex < courseData.videos.length - 1) {
            setCurrentVideoIndex(prevIndex => prevIndex + 1);
        } else {
            alert("You are at the end of the course!");
        }
    };

    const handlePrevVideo = () => {
        if (currentVideoIndex > 0) {
            setCurrentVideoIndex(prevIndex => prevIndex - 1);
        } else {
            alert("You are at the first video.");
        }
    };
    // ----------------------------------------------------
    // UPDATED useEffect: Data Fetching with Token
    // ----------------------------------------------------
    // --- UPDATED useEffect: Fetch Progress & Content ---
    useEffect(() => {
        if (!token) return;
        
        const fetchAllData = async () => {
            setLoading(true);
            setError(null);
            
            const API_URL = `http://localhost:8000/api`;
            const headers = { 'Authorization': `Bearer ${token}` };

            try {
                // 1. Fetch Progress (MUST be done first)
                const progressRes = await fetch(`${API_URL}/progress/me`, { headers });
                if (progressRes.status === 401) { handleLogout(); throw new Error("Session expired."); }
                
                const progressData = await progressRes.json();
                const progressMap = progressData.reduce((acc, item) => {
                    acc[item.video_id] = { is_completed: item.is_completed, quiz_score: item.quiz_score };
                    return acc;
                }, {});
                setUserProgress(progressMap);

                // 2. Fetch Course Content
                const courseRes = await fetch(`${API_URL}/courses/3`, { headers });
                if (!courseRes.ok) throw new Error(`HTTP error! Status: ${courseRes.status}`);
                const courseData = await courseRes.json();
                setCourseData(courseData);

                // 3. Set Starting Index (Continue Learning Logic)
                const startIndex = findStartingVideo(courseData, progressMap);
                setCurrentVideoIndex(startIndex);

            } catch (err) {
                console.error("Failed to fetch all data:", err);
                setError(err.message || "Failed to load all course data.");
            } finally {
                setLoading(false);
            }
        };
        
        fetchAllData();
    }, [token]);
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
        return <div style={{ padding: '20px' }}>Loading course and your progress...</div>; 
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
    // Check if the current video is completed to prevent quiz retakes (optional)
    const isVideoCompleted = userProgress[currentVideo.id]?.is_completed || false; 
    const isFirstVideo = currentVideoIndex === 0;
    const isLastVideo = currentVideoIndex === courseData.videos.length - 1;

    return (
        <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
            {/* 1. Sidebar */}
            <Sidebar
                videos={courseData.videos}
                currentVideoIndex={currentVideoIndex}
                onVideoSelect={handleVideoSelect}
                userProgress={userProgress}
            />

            {/* 2. Main Content Area */}
            <div style={{ flexGrow: 1, padding: '20px', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
                    <h1>{courseData.title}</h1>
                    <button onClick={handleLogout} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        Log Out
                    </button>
                </header>
                
                <p style={{ color: '#666' }}>Progress: Video {currentVideoIndex + 1} of {courseData.videos.length}</p>
                
                <VideoView 
                    youtubeId={currentVideo.youtube_id} 
                    title={currentVideo.title} 
                />

                {/* Navigation Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', marginBottom: '20px' }}>
                    <button 
                        onClick={handlePrevVideo} 
                        disabled={isFirstVideo}
                        style={{ padding: '10px 20px', cursor: isFirstVideo ? 'not-allowed' : 'pointer' }}
                    >
                        ◀️ Previous
                    </button>
                    <button 
                        onClick={handleNextVideo} 
                        disabled={isLastVideo}
                        style={{ padding: '10px 20px', cursor: isLastVideo ? 'not-allowed' : 'pointer' }}
                    >
                        Next Video ▶️
                    </button>
                </div>
                
                {/* Quiz/Completion Section (Your existing logic) */}
                {currentVideo.quiz.length > 0 ? (
                    <div>
                        {isVideoCompleted && (
                            <div style={{ padding: '15px', backgroundColor: '#e9f7ef', border: '1px solid #d4edda', color: '#155724', marginBottom: '20px', borderRadius: '5px' }}>
                                ✅ **Completed!** You scored {userProgress[currentVideo.id].quiz_score}% on this Mastery Gate.
                                <button onClick={handleNextVideo} style={{ marginLeft: '20px', padding: '5px 10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                                    Go to Next Video
                                </button>
                            </div>
                        )}
                        
                        {!isVideoCompleted && (
                            <QuizView 
                                quiz={currentVideo.quiz} 
                                currentVideoId={currentVideo.id} 
                                onQuizSubmission={handleQuizSuccessAndSave} 
                            />
                        )}
                    </div>
                ) : (
                    <p style={{ fontStyle: 'italic' }}>No Mastery Gate quiz available for this video.</p>
                )}
            </div>
        </div>
    );
};

export default CoursePlayer;