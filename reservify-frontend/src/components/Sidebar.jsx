import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;
  const cls = (path) => 'nav-item' + (isActive(path) ? ' active' : '');

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-placeholder"></div>
        <h1 className="brand-name">RESERVIFY</h1>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-label">MAIN</div>
          <Link to="/dashboard" className={cls('/dashboard')}>Dashboard</Link>
        </div>

        <div className="nav-section">
          <div className="nav-label">BOOKINGS</div>
          <Link to="/transactions" className={cls('/transactions')}>All Bookings</Link>
          <Link to="/booking" className={cls('/booking')}>New Booking</Link>
        </div>

        <div className="nav-section">
          <div className="nav-label">MANAGEMENT</div>
          <Link to="/rooms" className={cls('/rooms')}>Rooms</Link>
          <Link to="/employees" className={cls('/employees')}>Employees</Link>
        </div>

        <div className="nav-section">
          <div className="nav-label">REPORTS</div>
          <Link to="/reports" className={cls('/reports')}>Reports</Link>
        </div>
      </nav>
    </aside>
  );
}
