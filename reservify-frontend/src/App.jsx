import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/global.css';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RoomList from './pages/RoomList';
import BookingFlow from './pages/BookingFlow';
import Transactions from './pages/Transactions';
import Employees from './pages/Employees';
import Reports from './pages/Reports';

const AUTH_KEY = 'reservify_auth';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(
    () => sessionStorage.getItem(AUTH_KEY) === 'true'
  );

  const handleLogin = () => {
    sessionStorage.setItem(AUTH_KEY, 'true');
    setIsAuthenticated(true);
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route
          path="/dashboard"
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/rooms"
          element={isAuthenticated ? <RoomList /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/booking"
          element={isAuthenticated ? <BookingFlow /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/transactions"
          element={isAuthenticated ? <Transactions /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/employees"
          element={isAuthenticated ? <Employees /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/reports"
          element={isAuthenticated ? <Reports /> : <Navigate to="/login" replace />}
        />
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </Router>
  );
}

export default App;
