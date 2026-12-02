import { clearToken, getToken, setToken } from './api';

const SESSION_KEY = 'reservify_session';

function decodePayload(token) {
  try {
    const part = token.split('.')[1];
    const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveSession(token, extra = {}) {
  const claims = decodePayload(token) || {};
  const session = {
    token,
    userId: claims.userId || extra.userId || null,
    role: claims.role || extra.role || null,
    ...extra
  };
  setToken(token);
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function updateSession(patch) {
  const current = readSession();
  if (!current) return null;
  const next = { ...current, ...patch };
  localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  return next;
}

export function getSession() {
  if (!getToken()) return null;
  return readSession();
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function logout() {
  clearToken();
  localStorage.removeItem(SESSION_KEY);
}

export function sessionRole() {
  return getSession()?.role || null;
}
