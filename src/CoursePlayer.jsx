// src/CoursePlayer.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import VideoView from './components/VideoView.jsx';
import QuizView from './components/QuizView.jsx';
import Sidebar from './components/Sidebar.jsx'; // ⬅️ Corrected capitalization
import { getToken, removeToken } from './utils/auth';


// The ProtectedRoute handles authentication, so we don't need any props here.
const CoursePlayer = () => { 
    
    // --- Hook and State Setup ---
    const { courseId } = useParams(); // Gets the dynamic ID
    const navigate = useNavigate();

    // Core Data States
    const [courseData, setCourseData] = useState(null);
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Progress Tracking State
    const [userProgress, setUserProgress] = useState({}); 

    // --- API & Persistence Logic (Placeholder) ---
    // (Your existing handleQuizSuccessAndSave, handleNextVideo, etc. functions go here)
    // --- Function to handle saving quiz results to the server ---
    const handleQuizSuccessAndSave = async (score) => {
        // 1. Set loading state to prevent double submission
        setLoading(true);
        const token = getToken();
        
        // Get details for the API call
        const currentVideo = courseData.videos[currentVideoIndex];
        const videoId = currentVideo.id;
        // Mastery Gate Logic: 70% required
        const isCompleted = score >= 70; 

        // Prepare data payload for the backend (Pydantic schema: ProgressSubmit)
        const progressData = {
            video_id: videoId,
            quiz_score: Math.round(score), // Ensure score is a whole number
            is_completed: isCompleted,
        };

        try {
            const response = await fetch('http://localhost:8000/api/progress', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(progressData),
            });

            if (response.status === 401) {
                // Token expired/invalid
                removeToken();
                navigate('/login');
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to save progress to the server.');
            }

            // 2. Update local state to reflect the new progress
            setUserProgress(prevProgress => ({
                ...prevProgress,
                [videoId]: progressData, // Use the data sent to the backend
            }));

        } catch (e) {
            console.error("Progress Saving Error:", e);
            setError(`Failed to save progress: ${e.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleNextVideo = () => {
        const totalVideos = courseData.videos.length;
        
        // Check if the current video is the LAST video in the course
        if (currentVideoIndex < totalVideos - 1) {
            // If not the last video, move to the next index
            setCurrentVideoIndex(prevIndex => prevIndex + 1);
        } else {
            // If it IS the last video, redirect to the Dashboard
            alert("Congratulations! You have completed the entire course!");
            navigate('/dashboard'); 
        }
    };
    // --- Utility: Find the first incomplete video (Your existing logic) ---
    const findStartingVideo = (course, progress) => {
        if (!course || !course.videos) return 0;
        for (let i = 0; i < course.videos.length; i++) {
            const video = course.videos[i];
            const videoProgress = progress[video.id];
            if (!videoProgress || !videoProgress.is_completed) {
                return i;
            }
        }
        return 0; 
    };

    // --- EFFECT HOOK: Fetch Course and User Progress ---
    useEffect(() => {
        const fetchCourseAndProgress = async () => {
            setLoading(true);
            setError(null);
            
            // 🛑 CRITICAL: Get token INSIDE the useEffect hook
            const token = getToken(); 

            if (!token || !courseId) { 
                // This shouldn't happen with ProtectedRoute, but is a safe fallback
                navigate('/login'); 
                return;
            }

            try {
                // 1. Fetch Course Data
                const courseResponse = await fetch(`http://localhost:8000/api/courses/${courseId}`, {
                    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', },
                });

                if (courseResponse.status === 401) {
                    removeToken();
                    navigate('/login');
                    return;
                }
                if (!courseResponse.ok) {
                    throw new Error(`Failed to fetch course: ${courseResponse.status}`);
                }
                
                const course = await courseResponse.json();
                setCourseData(course);

                // 2. Fetch User Progress (Simplified fetch)
                const progressResponse = await fetch('http://localhost:8000/api/progress', {
                     headers: { 'Authorization': `Bearer ${token}` }
                });
                const progressList = await progressResponse.json();
                
                const videoIds = course.videos.map(v => v.id);
                const progressMap = progressList.reduce((acc, progressItem) => {
                    if (videoIds.includes(progressItem.video_id)) {
                        acc[progressItem.video_id] = progressItem;
                    }
                    return acc;
                }, {});

                setUserProgress(progressMap);

                // 3. Set the starting video index
                const startingIndex = findStartingVideo(course, progressMap);
                setCurrentVideoIndex(startingIndex);

            } catch (e) {
                console.error("Course Loading Error:", e);
                setError(`Could not load course. Error: ${e.message}`);
                // Redirect back to dashboard if a course fetch fails completely
                navigate('/dashboard'); 
            } finally {
                setLoading(false);
            }
        };

        fetchCourseAndProgress();
    }, [courseId, navigate]); 
    // -----------------------------------------------------------------------
    
    // --- Render Logic ---
    if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Loading Course Content...</div>;
    if (error) return <div style={{ color: 'red', textAlign: 'center', padding: '50px' }}>Error: {error}</div>;
    // 🛑 CRITICAL: If courseData is still null after loading is false, something went wrong.
    if (!courseData) return <div style={{ textAlign: 'center', padding: '50px' }}>Course Not Found or Failed to Load.</div>; 

    const currentVideo = courseData.videos[currentVideoIndex];
    const isVideoCompleted = userProgress[currentVideo.id]?.is_completed || false;
    const isLastVideo = currentVideoIndex === courseData.videos.length - 1;

    return (
        <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
            {/* Sidebar */}
            <Sidebar 
                videos={courseData.videos}
                currentVideoIndex={currentVideoIndex}
                onVideoSelect={setCurrentVideoIndex}
                userProgress={userProgress}
            />

            {/* Main Content Area */}
            <div style={{ flexGrow: 1, padding: '20px', overflowY: 'auto' }}>
                <h1 style={{ marginBottom: '20px', color: '#333' }}>{courseData.title}</h1>

                {/* Video Player */}
                <VideoView 
                    youtubeId={currentVideo.youtube_id} 
                    title={currentVideo.title}
                />
                <hr style={{ margin: '30px 0' }}/>

                {/* Quiz/Completion Section */}
            {currentVideo.quizzes.length > 0 ? (
                <div>
                    {isVideoCompleted && (
                        <div style={{ padding: '15px', backgroundColor: '#e9f7ef', border: '1px solid #d4edda', color: '#155724', marginBottom: '20px', borderRadius: '5px' }}>
                            ✅ **Completed!** You scored {userProgress[currentVideo.id].quiz_score}% on this Mastery Gate.
                            
                            <button 
                                onClick={handleNextVideo} 
                                style={{ 
                                    marginLeft: '20px', 
                                    padding: '5px 10px', 
                                    backgroundColor: isLastVideo ? '#ffc107' : '#28a745', // Highlight finish button
                                    color: isLastVideo ? '#333' : 'white', // Text color change
                                    border: 'none', 
                                    borderRadius: '3px', 
                                    cursor: 'pointer' 
                                }}
                            >
                                {/* 🛑 CRITICAL UI TEXT CHANGE */}
                                {isLastVideo ? 'Go to Dashboard' : 'Go to Next Video'}
                            </button>
                        </div>
                    )}
                    
                    {!isVideoCompleted && (
                        <QuizView 
                            quiz={currentVideo.quizzes[0].question_data} 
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