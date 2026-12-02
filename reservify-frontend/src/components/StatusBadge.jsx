import React from 'react';

export default function StatusBadge({ status }) {
  const getStatusClass = () => {
    switch (status.toLowerCase()) {
      case 'available':
      case 'confirmed':
        return 'badge badge-success';
      case 'pending':
      case 'maintenance':
        return 'badge badge-warning';
      case 'booked':
      case 'cancelled':
        return 'badge badge-danger';
      default:
        return 'badge';
    }
  };
  
  const getStatusText = () => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };
  
  return (
    <span className={getStatusClass()}>
      {getStatusText()}
    </span>
  );
}
