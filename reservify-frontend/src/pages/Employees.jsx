import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { employees } from '../data/mockData';
import './Employees.css';

export default function Employees() {
  const [activeTab, setActiveTab] = useState('employees');

  return (
    <MainLayout
      title="Management"
      actions={<button className="btn btn-primary">+ Add Employee</button>}
    >
      <div className="employees-content">
        <div className="tabs">
          <button
            className={activeTab === 'employees' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('employees')}
          >
            Employees
          </button>
          <button
            className={activeTab === 'facilities' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('facilities')}
          >
            Facilities
          </button>
        </div>

        {activeTab === 'employees' && (
          <div className="card no-pad">
            <table className="table">
              <thead>
                <tr>
                  <th>NAME</th>
                  <th>USERNAME</th>
                  <th>ROLE</th>
                  <th>DIVISION</th>
                  <th>POSITION</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td className="text-body-strong">{employee.name}</td>
                    <td>{employee.username}</td>
                    <td>
                      <span
                        className={
                          employee.role === 'Admin' ? 'badge badge-primary' : 'badge badge-success'
                        }
                      >
                        {employee.role}
                      </span>
                    </td>
                    <td>{employee.division}</td>
                    <td>{employee.position}</td>
                    <td>
                      <button className="action-btn">Edit</button>
                      <button className="action-btn">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'facilities' && (
          <div className="card">
            <p className="text-gray">Facilities management coming soon.</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
