import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import RoomCard from '../components/RoomCard';
import { rooms } from '../data/mockData';
import './RoomList.css';

export default function RoomList() {
  const [selectedFilters, setSelectedFilters] = useState(['available']);

  const filteredRooms = rooms.filter(room => 
    selectedFilters.length === 0 || selectedFilters.includes(room.status)
  );

  const handleFilterChange = (status) => {
    setSelectedFilters(prev => 
      prev.includes(status) 
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  return (
    <MainLayout 
      title="Rooms"
      actions={
        <button className="btn btn-primary">+ Add Room</button>
      }
    >
      <div className="room-list-content">
        <div className="filter-sidebar">
          <h3 className="text-small-strong mb-16">FILTERS</h3>
          
          <div className="filter-section">
            <h4 className="filter-label">Status</h4>
            <label className="filter-option">
              <input 
                type="checkbox" 
                className="checkbox"
                checked={selectedFilters.includes('available')}
                onChange={() => handleFilterChange('available')}
              />
              <span>Available</span>
            </label>
            <label className="filter-option">
              <input 
                type="checkbox" 
                className="checkbox"
                checked={selectedFilters.includes('booked')}
                onChange={() => handleFilterChange('booked')}
              />
              <span>Booked</span>
            </label>
            <label className="filter-option">
              <input 
                type="checkbox" 
                className="checkbox"
                checked={selectedFilters.includes('maintenance')}
                onChange={() => handleFilterChange('maintenance')}
              />
              <span>Maintenance</span>
            </label>
          </div>
        </div>

        <div className="room-list-main">
          <input 
            type="text" 
            className="input input-gray mb-24" 
            placeholder="Search rooms..."
            style={{ maxWidth: '400px' }}
          />
          
          <div className="room-grid">
            {filteredRooms.map(room => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
