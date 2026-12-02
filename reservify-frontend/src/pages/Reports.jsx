import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { reportStats } from '../data/mockData';
import './Reports.css';

export default function Reports() {
  const [dateRange, setDateRange] = useState('December 1 - December 31, 2026');
  const [reportType, setReportType] = useState('All Bookings Summary');

  return (
    <MainLayout title="Booking Reports">
      <div className="reports-content">
        <div className="report-config card">
          <h2 className="text-h2 mb-24">Generate Report</h2>
          
          <div className="form-group">
            <label className="form-label text-small-strong">DATE RANGE</label>
            <select 
              className="select" 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option>December 1 - December 31, 2026</option>
              <option>November 1 - November 30, 2026</option>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label text-small-strong">REPORT TYPE</label>
            <select 
              className="select"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option>All Bookings Summary</option>
              <option>Room Utilization Report</option>
              <option>Employee Booking Report</option>
            </select>
          </div>

          <button className="btn btn-accent mt-24" style={{ width: '100%' }}>
            Download Report
          </button>
        </div>

        <div className="report-preview mt-32">
          <h3 className="text-small-strong mb-24">PREVIEW</h3>
          
          <div className="preview-stats">
            <div className="preview-stat">
              <div className="preview-stat-value" style={{ color: 'var(--gray-900)' }}>
                {reportStats.totalBookings}
              </div>
              <div className="preview-stat-label">Total Bookings</div>
            </div>
            <div className="preview-stat">
              <div className="preview-stat-value text-success">
                {reportStats.confirmed}
              </div>
              <div className="preview-stat-label">Confirmed</div>
            </div>
            <div className="preview-stat">
              <div className="preview-stat-value text-warning">
                {reportStats.pending}
              </div>
              <div className="preview-stat-label">Pending</div>
            </div>
            <div className="preview-stat">
              <div className="preview-stat-value text-danger">
                {reportStats.cancelled}
              </div>
              <div className="preview-stat-label">Cancelled</div>
            </div>
          </div>

          <p className="text-small text-gray mt-24">
            Report will include detailed breakdown by room, employee, and time period.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}
