// Data contoh dipakai saat backend belum tersedia (mode demo).
// Bentuknya mengikuti respons API supaya komponen tidak perlu tahu sumbernya.

export const rooms = [
  { id: 'rm-001', name: 'Meeting Room A', room_type: 'Conference', capacity: 10, status: 'available' },
  { id: 'rm-002', name: 'Conference Room B', room_type: 'Conference', capacity: 20, status: 'booked' },
  { id: 'rm-003', name: 'Training Room', room_type: 'Training', capacity: 30, status: 'available' },
  { id: 'rm-004', name: 'Small Room C', room_type: 'Meeting', capacity: 6, status: 'maintenance' },
  { id: 'rm-005', name: 'Boardroom', room_type: 'Boardroom', capacity: 14, status: 'available' },
  { id: 'rm-006', name: 'Focus Room D', room_type: 'Meeting', capacity: 4, status: 'booked' }
];

export const employees = [
  {
    id: 'emp-001',
    name: 'John Anderson',
    username: 'j.anderson',
    role: 'admin',
    division: 'IT Department',
    position: 'System Administrator',
    contact: '0811-2345-678'
  },
  {
    id: 'emp-002',
    name: 'Sarah Wijaya',
    username: 's.wijaya',
    role: 'employee',
    division: 'HR Department',
    position: 'HR Manager',
    contact: '0812-3456-789'
  },
  {
    id: 'emp-003',
    name: 'Budi Santoso',
    username: 'b.santoso',
    role: 'employee',
    division: 'Finance',
    position: 'Finance Manager',
    contact: '0813-4567-890'
  }
];

export const facilities = [
  { id: 'fac-001', name: 'Projector', quantity: 4 },
  { id: 'fac-002', name: 'Whiteboard', quantity: 6 },
  { id: 'fac-003', name: 'Video Conference Kit', quantity: 2 },
  { id: 'fac-004', name: 'Flip Chart', quantity: 3 }
];

function booking(id, roomId, employeeId, date, start, end, status, description) {
  return {
    id,
    roomId,
    employeeId,
    description,
    status,
    startTime: date + 'T' + start + ':00+07:00',
    endTime: date + 'T' + end + ':00+07:00'
  };
}

export const transactions = [
  booking('BKG-2026-001', 'rm-001', 'emp-001', '2026-12-02', '09:00', '11:00', 'confirmed', 'Sprint planning'),
  booking('BKG-2026-002', 'rm-002', 'emp-002', '2026-12-02', '13:00', '15:00', 'pending', 'Interview panel'),
  booking('BKG-2026-003', 'rm-003', 'emp-003', '2026-12-02', '15:00', '17:00', 'confirmed', 'Budget review'),
  booking('BKG-2026-004', 'rm-001', 'emp-002', '2026-12-01', '09:00', '10:00', 'confirmed', 'HR sync'),
  booking('BKG-2026-005', 'rm-005', 'emp-003', '2026-12-01', '10:00', '12:00', 'confirmed', 'Quarterly review'),
  booking('BKG-2026-006', 'rm-002', 'emp-001', '2026-12-01', '14:00', '16:00', 'cancelled', 'Vendor meeting'),
  booking('BKG-2026-007', 'rm-003', 'emp-002', '2026-12-01', '16:00', '17:00', 'pending', 'Onboarding session'),
  booking('BKG-2026-008', 'rm-001', 'emp-003', '2026-12-03', '09:00', '11:00', 'confirmed', 'Product demo'),
  booking('BKG-2026-009', 'rm-005', 'emp-002', '2026-12-03', '11:00', '12:00', 'confirmed', 'Design critique'),
  booking('BKG-2026-010', 'rm-002', 'emp-001', '2026-12-03', '13:00', '15:00', 'pending', 'Architecture review'),
  booking('BKG-2026-011', 'rm-003', 'emp-003', '2026-12-03', '15:00', '17:00', 'confirmed', 'Training batch 2'),
  booking('BKG-2026-012', 'rm-001', 'emp-001', '2026-12-04', '09:00', '10:00', 'confirmed', 'Standup'),
  booking('BKG-2026-013', 'rm-005', 'emp-002', '2026-12-04', '10:00', '12:00', 'cancelled', 'Client call'),
  booking('BKG-2026-014', 'rm-002', 'emp-003', '2026-12-04', '14:00', '16:00', 'pending', 'Budget planning')
];

export const timeSlots = [
  { time: '09:00-10:00', start: '09:00', end: '10:00', status: 'available', bookedBy: null },
  { time: '10:00-11:00', start: '10:00', end: '11:00', status: 'booked', bookedBy: 'John Anderson' },
  { time: '11:00-12:00', start: '11:00', end: '12:00', status: 'available', bookedBy: null },
  { time: '13:00-14:00', start: '13:00', end: '14:00', status: 'available', bookedBy: null },
  { time: '14:00-15:00', start: '14:00', end: '15:00', status: 'available', bookedBy: null },
  { time: '15:00-16:00', start: '15:00', end: '16:00', status: 'available', bookedBy: null }
];
