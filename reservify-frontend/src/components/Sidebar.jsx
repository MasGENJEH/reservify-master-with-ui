import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';

const MENU = [
  {
    label: 'Main',
    items: [{ to: '/dashboard', label: 'Dashboard' }]
  },
  {
    label: 'Booking',
    items: [
      { to: '/transactions', label: 'Semua Booking' },
      { to: '/booking', label: 'Booking Baru' }
    ]
  },
  {
    label: 'Manajemen',
    items: [
      { to: '/rooms', label: 'Ruangan' },
      { to: '/facilities', label: 'Fasilitas' },
      { to: '/employees', label: 'Pegawai' }
    ]
  },
  {
    label: 'Laporan',
    items: [{ to: '/reports', label: 'Laporan' }]
  }
];

export default function Sidebar({ role = 'admin', open, onClose }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <div
        className={
          'fixed inset-0 z-30 bg-ink/40 lg:hidden ' + (open ? 'block' : 'hidden')
        }
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="app-sidebar"
        aria-label="Navigasi utama"
        className={
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-white py-6 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 ' +
          (open ? 'translate-x-0' : '-translate-x-full')
        }
      >
        <div className="flex items-center gap-3 px-6 pb-8">
          <Logo />
          <div className="min-w-0">
            <p className="text-base font-bold tracking-wide text-brand">RESERVIFY</p>
            <p className="text-[11px] text-muted">Sistem booking ruangan</p>
          </div>
          <button
            type="button"
            className="ml-auto rounded-md p-1.5 text-lg leading-none text-muted hover:bg-canvas hover:text-ink lg:hidden"
            onClick={onClose}
            aria-label="Tutup navigasi"
          >
            ×
          </button>
        </div>

        <nav className="flex-1 space-y-6">
          {MENU.map((group) => (
            <div key={group.label}>
              <p className="px-6 pb-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
                {group.label}
              </p>
              {group.items
                .filter((item) => !item.roles || item.roles.includes(role))
                .map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    aria-current={isActive(item.to) ? 'page' : undefined}
                    className={
                      'nav-item ' + (isActive(item.to) ? 'nav-item-active' : '')
                    }
                  >
                    {item.label}
                  </Link>
                ))}
            </div>
          ))}
        </nav>

        <p className="border-t border-line px-6 pt-4 text-[11px] text-muted">Reservify v1.0</p>
      </aside>
    </>
  );
}
