const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

const MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAYS_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateShort(value) {
  const date = toDate(value);
  if (!date) return '-';
  return date.getDate() + ' ' + MONTHS[date.getMonth()] + ' ' + date.getFullYear();
}

export function formatDateLong(date) {
  if (!date) return '-';
  return (
    DAYS_LONG[date.getDay()] +
    ', ' +
    date.getDate() +
    ' ' +
    MONTHS_LONG[date.getMonth()] +
    ' ' +
    date.getFullYear()
  );
}

export function formatMonthYear(date) {
  return MONTHS_LONG[date.getMonth()] + ' ' + date.getFullYear();
}

export function formatTime(value) {
  const date = toDate(value);
  if (!date) return '-';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return hours + ':' + minutes;
}

export function formatTimeRange(start, end) {
  return formatTime(start) + '-' + formatTime(end);
}

export function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export function toIsoDateTime(date) {
  return date.toISOString();
}

export function statusLabel(status) {
  if (!status) return '-';
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export function statusTone(status) {
  const value = (status || '').toLowerCase();
  if (['available', 'confirmed', 'active'].includes(value)) return 'success';
  if (['pending', 'maintenance'].includes(value)) return 'warning';
  if (['booked', 'cancelled', 'rejected'].includes(value)) return 'danger';
  return 'neutral';
}

export function roleLabel(role) {
  const value = (role || '').toLowerCase();
  if (value === 'ga') return 'GA';
  if (value === 'admin') return 'Admin';
  if (value === 'employee') return 'Employee';
  return statusLabel(role);
}

export function initials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function monthMatrix(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Senin sebagai awal minggu
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
