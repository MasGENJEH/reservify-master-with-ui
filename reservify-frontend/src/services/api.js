const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/+$/, '');

export const TOKEN_KEY = 'reservify_token';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function buildUrl(path, params) {
  const base = BASE_URL + path;
  if (!params) return base;
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.append(key, value);
  });
  const qs = query.toString();
  return qs ? base + '?' + qs : base;
}

async function request(path, { method = 'GET', body, params, responseType = 'json', timeout = 10000 } = {}) {
  const headers = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });
  } catch (error) {
    clearTimeout(timer);
    if (error.name === 'AbortError') {
      throw new ApiError('Server tidak merespons. Periksa koneksi ke backend.', 0);
    }
    throw new ApiError('Tidak dapat terhubung ke server.', 0);
  }
  clearTimeout(timer);

  if (responseType === 'blob') {
    if (!response.ok) throw new ApiError('Gagal mengunduh laporan.', response.status);
    return response.blob();
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.status?.message ||
      payload?.message ||
      'Permintaan gagal (' + response.status + ')';
    if (response.status === 401) clearToken();
    throw new ApiError(message, response.status);
  }

  return payload;
}

function unwrapPaged(payload) {
  return {
    items: Array.isArray(payload?.data) ? payload.data : [],
    paging: payload?.paging || null
  };
}

function unwrapSingle(payload) {
  return payload?.data ?? null;
}

export async function login(username, password) {
  const payload = await request('/auth/login', {
    method: 'POST',
    body: { username, password }
  });
  return unwrapSingle(payload);
}

export async function fetchRooms({ page, size, status } = {}) {
  const payload = await request('/rooms', { params: { page, size, status } });
  return unwrapPaged(payload);
}

export async function createRoom(room) {
  const payload = await request('/rooms', { method: 'POST', body: room });
  return unwrapSingle(payload);
}

export async function fetchEmployees({ page, size } = {}) {
  const payload = await request('/employees', { params: { page, size } });
  return unwrapPaged(payload);
}

export async function createEmployee(employee) {
  const payload = await request('/employees', { method: 'POST', body: employee });
  return unwrapSingle(payload);
}

export async function fetchFacilities({ page, size } = {}) {
  const payload = await request('/facilities', { params: { page, size } });
  return unwrapPaged(payload);
}

export async function createFacility(facility) {
  const payload = await request('/facilities', { method: 'POST', body: facility });
  return unwrapSingle(payload);
}

export async function fetchTransactions({ page, size, startDate, endDate } = {}) {
  const payload = await request('/transactions', {
    params: { page, size, startDate, endDate }
  });
  return unwrapPaged(payload);
}

export async function createTransaction(transaction) {
  const payload = await request('/transactions', { method: 'POST', body: transaction });
  return unwrapSingle(payload);
}

export async function downloadReport({ startDate, endDate, type } = {}) {
  return request('/reports/download', {
    params: { startDate, endDate, type },
    responseType: 'blob',
    timeout: 30000
  });
}

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
