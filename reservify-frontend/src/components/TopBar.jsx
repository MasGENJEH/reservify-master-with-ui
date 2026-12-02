import React from 'react';
import './TopBar.css';

export default function TopBar({ title, children }) {
  return (
    <div className="topbar">
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-actions">
        {children}
        <div className="user-info">
          <span className="user-name">Admin User</span>
        </div>
      </div>
    </div>
  );
}
