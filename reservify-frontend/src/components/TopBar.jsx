import React from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';
import { initials, roleLabel } from '../utils/format';

export default function TopBar({ title, subtitle, children, session, onOpenNav }) {
  const navigate = useNavigate();
  const name = session?.name || 'Admin User';
  const role = roleLabel(session?.role || 'admin');

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-4 py-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="rounded-md border border-line p-2 text-muted hover:bg-canvas hover:text-ink lg:hidden"
          onClick={onOpenNav}
          aria-label="Buka navigasi"
          aria-controls="app-sidebar"
        >
          <svg viewBox="0 0 20 20" className="size-5" fill="none" aria-hidden="true">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-ink sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-0.5 truncate text-xs text-muted">{subtitle}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        {children}

        <div className="flex items-center gap-3 border-line sm:border-l sm:pl-4">
          <span className="flex size-9 items-center justify-center rounded-lg bg-brand/10 text-xs font-bold text-brand">
            {initials(name)}
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold text-ink">{name}</p>
            <p className="text-[11px] text-muted">{role}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
