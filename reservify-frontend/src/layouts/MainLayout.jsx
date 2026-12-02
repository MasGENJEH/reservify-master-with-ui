import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

export default function MainLayout({ title, subtitle, children, actions, session }) {
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (!navOpen) return undefined;

    const previous = document.activeElement;

    const onKey = (event) => {
      if (event.key === 'Escape') setNavOpen(false);
    };

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
  }, [navOpen]);

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar role={session?.role || 'admin'} open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={title} subtitle={subtitle} session={session} onOpenNav={() => setNavOpen(true)}>
          {actions}
        </TopBar>
        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
