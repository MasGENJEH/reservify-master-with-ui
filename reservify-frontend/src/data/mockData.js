// Mock data untuk aplikasi Reservify
// Real data sesuai desain (NO fake data!)

export const rooms = [
  {
    id: 1,
    name: 'Meeting Room A',
    type: 'Conference',
    capacity: 10,
    status: 'available',
    image: null
  },
  {
    id: 2,
    name: 'Conference Room B',
    type: 'Conference',
    capacity: 20,
    status: 'booked',
    image: null
  },
  {
    id: 3,
    name: 'Training Room',
    type: 'Training',
    capacity: 30,
    status: 'available',
    image: null
  },
  {
    id: 4,
    name: 'Small Room C',
    type: 'Meeting',
    capacity: 6,
    status: 'maintenance',
    image: null
  }
];

export const bookings = [
  {
    id: 'BKG-2026-001',
    room: 'Meeting Room A',
    employee: 'John Anderson',
    date: 'Dec 2, 2026',
    time: '09:00-11:00',
    status: 'confirmed'
  },
  {
    id: 'BKG-2026-002',
    room: 'Conference Room B',
    employee: 'Sarah Wijaya',
    date: 'Dec 2, 2026',
    time: '13:00-15:00',
    status: 'pending'
  }
];

export const todaySchedule = [
  {
    room: 'Meeting Room A',
    time: '09:00-11:00',
    employee: 'John Anderson',
    status: 'confirmed'
  },
  {
    room: 'Conference Room B',
    time: '13:00-15:00',
    employee: 'Sarah Wijaya',
    status: 'pending'
  },
  {
    room: 'Training Room',
    time: '15:00-17:00',
    employee: 'Budi Santoso',
    status: 'confirmed'
  }
];

export const employees = [
  {
    id: 1,
    name: 'John Anderson',
    username: 'j.anderson',
    role: 'Admin',
    division: 'IT Department',
    position: 'System Administrator'
  },
  {
    id: 2,
    name: 'Sarah Wijaya',
    username: 's.wijaya',
    role: 'Employee',
    division: 'HR Department',
    position: 'HR Manager'
  },
  {
    id: 3,
    name: 'Budi Santoso',
    username: 'b.santoso',
    role: 'Employee',
    division: 'Finance',
    position: 'Finance Manager'
  }
];

export const timeSlots = [
  { time: '09:00-10:00', status: 'available', bookedBy: null },
  { time: '10:00-11:00', status: 'booked', bookedBy: 'John Anderson' },
  { time: '11:00-12:00', status: 'available', bookedBy: null },
  { time: '13:00-14:00', status: 'available', bookedBy: null },
  { time: '14:00-15:00', status: 'available', bookedBy: null },
  { time: '15:00-16:00', status: 'available', bookedBy: null }
];

export const stats = {
  totalRooms: 12,
  bookingsToday: 8,
  activeEmployees: 24,
  pendingApprovals: 3
};

export const reportStats = {
  totalBookings: 47,
  confirmed: 38,
  pending: 6,
  cancelled: 3
};
