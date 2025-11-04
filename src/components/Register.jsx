import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // ⬅️ NEW IMPORT

// The prop onSwitchToLogin is now obsolete
const Register = () => {
    const navigate = useNavigate(); // ⬅️ NEW HOOK
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        const userData = {
            email: email,
            password: password
        };
        
        try {
            const response = await fetch('http://localhost:8000/api/auth/register', {
                method: 'POST',
                // CRITICAL FIX: Send data as application/json
                headers: {
                    'Content-Type': 'application/json' 
                },
                // CRITICAL FIX: Convert JavaScript object to a JSON string
                body: JSON.stringify(userData) 
            });

            const data = await response.json();

            if (!response.ok) {
                // Check if the API returned a specific error (e.g., email already exists)
                throw new Error(data.detail || 'Registration failed.');
            }

            // Successful registration
            setMessage('Registration successful! Please log in now.');
            // After 2 seconds, redirect the user to the login screen
            setTimeout(onSwitchToLogin, 2000); 

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h2>Register New Account</h2>
            <form onSubmit={handleSubmit}>
                {message && <p style={{ color: 'green', fontWeight: 'bold' }}>{message}</p>}
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <div style={{ marginBottom: '15px' }}>
                    <label>Email:</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '8px' }} />
                </div>
                <div style={{ marginBottom: '20px' }}>
                    <label>Password:</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '8px' }} />
                </div>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    Register
                </button>
            </form>
            <p style={{ marginTop: '20px', textAlign: 'center' }}>
                Already have an account? 
                {/* 🛑 CRITICAL FIX: Use navigate to route to the login page */}
                <button 
                    onClick={() => navigate('/login')} 
                    style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer' }}
                >
                    Log In
                </button>
            </p>
        </div>
    );
};

export default Register;