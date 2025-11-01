import React from 'react';

const Sidebar = ({ videos, currentVideoIndex, onVideoSelect, userProgress }) => {
    return (
        <div style={{ width: '250px', padding: '10px', borderRight: '1px solid #eee', height: '100vh', overflowY: 'auto' }}>
            <h3 style={{ borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>Course Content</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
                {videos.map((video, index) => {
                    const isCompleted = userProgress[video.id]?.is_completed || false;
                    const isCurrent = index === currentVideoIndex;

                    return (
                        <li 
                            key={video.id}
                            onClick={() => onVideoSelect(index)}
                            style={{
                                padding: '10px 5px',
                                cursor: 'pointer',
                                backgroundColor: isCurrent ? '#e6f7ff' : 'white',
                                color: isCurrent ? '#007bff' : '#333',
                                borderRadius: '4px',
                                marginBottom: '5px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: isCurrent ? 'bold' : 'normal',
                            }}
                        >
                            <span style={{ marginRight: '8px' }}>
                                {isCompleted ? '✅' : '➡️'}
                            </span>
                            {video.title}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default Sidebar;