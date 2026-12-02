import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { login } from '../services/api';
import { saveSession } from '../services/auth';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const finish = (session) => {
    onLogin(session);
    navigate('/dashboard', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(username.trim(), password);
      const token = data?.token;
      if (!token) throw new Error('Token tidak diterima dari server.');

      finish(saveSession(token, { name: username.trim() }));
    } catch (err) {
      if (err.status === 0) {
        setError(
          'Backend belum berjalan di ' +
            (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1') +
            '. Jalankan server Go, atau gunakan mode demo.'
        );
      } else {
        setError(err.message || 'Login gagal. Periksa username dan password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    finish(
      saveSession('demo-mode', {
        userId: 'demo-admin',
        role: 'admin',
        name: 'Admin Demo',
        demo: true
      })
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4 sm:p-6">
      <div className="w-full max-w-[600px] rounded-xl border border-line bg-white p-6 text-center sm:p-10">
        <Logo className="mx-auto size-[100px] rounded-[20px] bg-brand p-6 text-white" />

        <h1 className="mt-6 text-3xl font-bold tracking-wide text-brand">RESERVIFY</h1>
        <p className="mt-2 text-base text-muted">Sistem booking ruangan</p>

        <form onSubmit={handleSubmit} className="mx-auto mt-8 flex w-full max-w-[440px] flex-col gap-4">
          <label className="sr-only" htmlFor="login-username">
            Username
          </label>
          <input
            id="login-username"
            type="text"
            className="field"
            placeholder="Username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <label className="sr-only" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="field"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && (
            <p
              role="alert"
              className="rounded border border-red-200 bg-red-50 px-3 py-2.5 text-left text-xs text-red-700"
            >
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-accent h-12 w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mx-auto mt-4 mb-4 flex w-full max-w-[440px] items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          <span>atau</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          className="btn btn-ghost mx-auto h-11 w-full max-w-[440px]"
          onClick={handleDemo}
        >
          Masuk dengan data demo
        </button>

        <p className="mt-8 text-xs text-muted">&copy; 2026 Reservify. Semua hak dilindungi.</p>
      </div>
    </div>
  );
}
