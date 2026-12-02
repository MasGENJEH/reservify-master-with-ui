import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/StatusBadge';
import { bookings } from '../data/mockData';
import './Transactions.css';

export default function Transactions() {
  const [currentPage, setCurrentPage] = useState(1);
  const totalBookings = 47;
  const perPage = 10;
  const totalPages = Math.ceil(totalBookings / perPage);

  return (
    <MainLayout 
      title="All Bookings"
      actions={
        <button className="btn btn-secondary">Export Report</button>
      }
    >
      <div className="transactions-content">
        <div className="filter-bar">
          <input 
            type="text" 
            className="input input-gray" 
            placeholder="Search bookings..."
            style={{ width: '300px' }}
          />
          <select className="select" style={{ width: '200px' }}>
            <option>All Status</option>
            <option>Confirmed</option>
            <option>Pending</option>
            <option>Cancelled</option>
          </select>
          <input 
            type="text" 
            className="input input-gray" 
            value="Dec 1 - Dec 31, 2026"
            readOnly
            style={{ width: '200px' }}
          />
        </div>

        <div className="card mt-24">
          <table className="table">
            <thead>
              <tr>
                <th>BOOKING ID</th>
                <th>ROOM</th>
                <th>EMPLOYEE</th>
                <th>DATE</th>
                <th>TIME</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="text-body-strong">{booking.id}</td>
                  <td>{booking.room}</td>
                  <td>{booking.employee}</td>
                  <td>{booking.date}</td>
                  <td>{booking.time}</td>
                  <td><StatusBadge status={booking.status} /></td>
                  <td>
                    <button className="action-menu">⋮</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <div className="pagination-info text-small text-gray">
              Showing 1-{perPage} of {totalBookings} bookings
            </div>
            <div className="pagination-controls">
              <select className="select" style={{ width: '80px' }}>
                <option>10</option>
                <option>25</option>
                <option>50</option>
              </select>
              <span className="text-small text-gray">
                {currentPage} of {totalPages}
              </span>
              <button className="btn btn-ghost btn-sm" disabled>Prev</button>
              <button className="btn btn-secondary btn-sm">Next</button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
