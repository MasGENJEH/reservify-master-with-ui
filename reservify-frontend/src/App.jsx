import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { SessionProvider } from './context/SessionContext';
import { getSession, isAuthenticated } from './services/auth';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RoomList from './pages/RoomList';
import BookingFlow from './pages/BookingFlow';
import Transactions from './pages/Transactions';
import Employees from './pages/Employees';
import Facilities from './pages/Facilities';
import Reports from './pages/Reports';

function RequireAuth({ children }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [session, setSession] = useState(() => getSession());

  const handleLogin = (nextSession) => setSession(nextSession);

  return (
    <SessionProvider session={session}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/rooms"
            element={
              <RequireAuth>
                <RoomList />
              </RequireAuth>
            }
          />
          <Route
            path="/booking"
            element={
              <RequireAuth>
                <BookingFlow />
              </RequireAuth>
            }
          />
          <Route
            path="/transactions"
            element={
              <RequireAuth>
                <Transactions />
              </RequireAuth>
            }
          />
          <Route
            path="/employees"
            element={
              <RequireAuth>
                <Employees />
              </RequireAuth>
            }
          />
          <Route
            path="/facilities"
            element={
              <RequireAuth>
                <Facilities />
              </RequireAuth>
            }
          />
          <Route
            path="/reports"
            element={
              <RequireAuth>
                <Reports />
              </RequireAuth>
            }
          />
          <Route
            path="*"
            element={<Navigate to={isAuthenticated() ? '/dashboard' : '/login'} replace />}
          />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
