import React from 'react';
import MainLayout from '../layouts/MainLayout';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { stats, todaySchedule } from '../data/mockData';
import './Dashboard.css';

export default function Dashboard() {
  return (
    <MainLayout title="Dashboard">
      <div className="dashboard-content">
        <div className="stats-row">
          <StatCard label="Total Rooms" value={stats.totalRooms} />
          <StatCard label="Bookings Today" value={stats.bookingsToday} />
          <StatCard label="Active Employees" value={stats.activeEmployees} />
          <StatCard label="Pending Approvals" value={stats.pendingApprovals} />
        </div>

        <div className="card mt-32">
          <h2 className="text-h2 mb-24">Today's Schedule</h2>
          <table className="table">
            <thead>
              <tr>
                <th>ROOM</th>
                <th>TIME</th>
                <th>EMPLOYEE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {todaySchedule.map((schedule, index) => (
                <tr key={index}>
                  <td>{schedule.room}</td>
                  <td>{schedule.time}</td>
                  <td>{schedule.employee}</td>
                  <td><StatusBadge status={schedule.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="quick-actions mt-32">
          <div className="action-card card">
            <h3 className="text-h2 mb-16">Manage Rooms</h3>
            <p className="text-gray mb-16">Add, edit, or remove rooms</p>
            <button className="btn btn-primary">Go to Rooms</button>
          </div>
          <div className="action-card card">
            <h3 className="text-h2 mb-16">View All Bookings</h3>
            <p className="text-gray mb-16">See all booking transactions</p>
            <button className="btn btn-primary">Go to Bookings</button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
