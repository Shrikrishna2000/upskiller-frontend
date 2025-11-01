import React from 'react';
import ReactDOM from 'react-dom/client';
// 1. Import the CoursePlayer component we created
import CoursePlayer from './CoursePlayer'; 
// import App from './App.jsx';
// 2. Import your main stylesheet (if applicable)
import './index.css'; 

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {/* Render the CoursePlayer component */}
    <CoursePlayer />
  </React.StrictMode>
);