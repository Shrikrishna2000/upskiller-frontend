import React from 'react';

const VideoView = ({ youtubeId, title }) => {
    // The youtube_id is what's needed for the standard embed link
    const videoUrl = `https://www.youtube.com/embed/${youtubeId}`;

    return (
        <div style={{ marginBottom: '20px', backgroundColor: '#333', padding: '10px' }}>
            <h2 style={{ color: 'white' }}>{title}</h2>
            <div className="video-responsive" style={{
                overflow: 'hidden',
                paddingBottom: '56.25%', // 16:9 aspect ratio
                position: 'relative',
                height: 0,
            }}>
                <iframe
                    title={title}
                    width="853"
                    height="480"
                    src={videoUrl}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                    }}
                ></iframe>
            </div>
        </div>
    );
};

export default VideoView;