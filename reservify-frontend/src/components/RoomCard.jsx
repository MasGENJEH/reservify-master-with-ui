import React from 'react';
import StatusBadge from './StatusBadge';
import './RoomCard.css';

export default function RoomCard({ room }) {
  return (
    <div className="room-card">
      <div className="room-image-placeholder"></div>
      <div className="room-card-content">
        <h3 className="room-name">{room.name}</h3>
        <p className="room-details">
          {room.type} • Capacity: {room.capacity}
        </p>
        <StatusBadge status={room.status} />
        <button className="btn btn-secondary btn-sm mt-16" style={{ width: '100%' }}>
          View Details
        </button>
      </div>
    </div>
  );
}
