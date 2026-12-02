import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simple authentication (in real app, call API)
    if (username && password) {
      onLogin();
      navigate('/dashboard');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card card-lg">
        <div className="logo-placeholder-large"></div>
        <h1 className="login-title text-display text-primary">RESERVIFY</h1>
        <p className="login-subtitle text-gray">Room Booking System</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            className="input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            className="input"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
            Masuk
          </button>
        </form>
        
        <p className="login-footer text-small text-gray">
          © 2026 Reservify. All rights reserved.
        </p>
      </div>
    </div>
  );
}
