import * as api from './api';
import { getSession } from './auth';
import * as mock from '../data/mockData';

export function isDemoMode() {
  return Boolean(getSession()?.demo);
}

const wait = (value, delay = 250) =>
  new Promise((resolve) => setTimeout(() => resolve(value), delay));

let demoSeq = 100;
const demoId = (prefix) => prefix + '-' + (demoSeq += 1);

export const dataSource = {
  async rooms({ page = 1, size = 10 } = {}) {
    if (isDemoMode()) {
      const items = mock.rooms;
      const totalRows = items.length;
      const totalPages = Math.max(1, Math.ceil(totalRows / size));
      const start = (page - 1) * size;
      const pagedItems = items.slice(start, start + size);
      return wait({
        items: pagedItems,
        paging: {
          page,
          rowsPerPage: size,
          totalRows,
          totalPages
        }
      });
    }
    return api.fetchRooms({ page, size });
  },

  async createRoom(payload) {
    if (isDemoMode()) {
      return wait({ ...payload, id: demoId('rm') });
    }
    return api.createRoom(payload);
  },

  async employees({ page = 1, size = 10 } = {}) {
    if (isDemoMode()) {
      const items = mock.employees;
      const totalRows = items.length;
      const totalPages = Math.max(1, Math.ceil(totalRows / size));
      const start = (page - 1) * size;
      return wait({
        items: items.slice(start, start + size),
        paging: { page, rowsPerPage: size, totalRows, totalPages }
      });
    }
    return api.fetchEmployees({ page, size });
  },

  async createEmployee(payload) {
    if (isDemoMode()) {
      return wait({ ...payload, id: demoId('emp') });
    }
    return api.createEmployee(payload);
  },

  async facilities({ page = 1, size = 10 } = {}) {
    if (isDemoMode()) {
      const items = mock.facilities;
      const totalRows = items.length;
      const totalPages = Math.max(1, Math.ceil(totalRows / size));
      const start = (page - 1) * size;
      return wait({
        items: items.slice(start, start + size),
        paging: { page, rowsPerPage: size, totalRows, totalPages }
      });
    }
    return api.fetchFacilities({ page, size });
  },

  async createFacility(payload) {
    if (isDemoMode()) {
      return wait({ ...payload, id: demoId('fac') });
    }
    return api.createFacility(payload);
  },

  async transactions({ startDate, endDate, page, size } = {}) {
    if (isDemoMode()) {
      const filtered = mock.transactions.filter((item) => {
        const day = item.startTime.slice(0, 10);
        if (startDate && day < startDate) return false;
        if (endDate && day > endDate) return false;
        return true;
      });

      const currentPage = Number(page) || 1;
      const perPage = Number(size) || filtered.length || 1;
      const start = (currentPage - 1) * perPage;
      const items = filtered.slice(start, start + perPage);

      return wait({
        items,
        paging: {
          page: currentPage,
          rowsPerPage: perPage,
          totalRows: filtered.length,
          totalPages: Math.max(1, Math.ceil(filtered.length / perPage))
        }
      });
    }
    return api.fetchTransactions({ startDate, endDate, page, size });
  },

  async createTransaction(payload) {
    if (isDemoMode()) {
      return wait({ ...payload, id: demoId('BKG'), createdAt: new Date().toISOString() });
    }
    return api.createTransaction(payload);
  },

  async downloadReport({ startDate, endDate, type } = {}) {
    if (isDemoMode()) {
      const rows = mock.transactions.filter((trx) => {
        const day = trx.startTime.slice(0, 10);
        if (startDate && day < startDate) return false;
        if (endDate && day > endDate) return false;
        return true;
      });

      const csvRows = [
        ['Booking ID', 'Room', 'Employee', 'Date', 'Time', 'Status'],
        ...rows.map((trx) => [
          trx.id,
          mock.rooms.find((room) => room.id === trx.roomId)?.name || trx.roomId,
          mock.employees.find((emp) => emp.id === trx.employeeId)?.name || trx.employeeId,
          trx.startTime.slice(0, 10),
          trx.startTime.slice(11, 16) + '-' + trx.endTime.slice(11, 16),
          trx.status
        ])
      ];
      const csv = csvRows.map((row) => row.map((cell) => '"' + cell + '"').join(',')).join('\n');
      return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    }
    return api.downloadReport({ startDate, endDate, type });
  }
};
