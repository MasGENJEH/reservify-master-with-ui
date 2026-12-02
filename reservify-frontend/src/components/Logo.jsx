import React from 'react';

// Mark identitas: denah ruangan sederhana (bukan hiasan).
export default function Logo({ className = 'size-11 rounded-xl bg-brand p-2.5 text-white' }) {
  return (
    <span
      className={'inline-flex shrink-0 items-center justify-center ' + className}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-full">
        <rect
          x="2.75"
          y="2.75"
          width="18.5"
          height="18.5"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M2.75 12h18.5M12 2.75v18.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="13.5" y="3.5" width="6.5" height="7" rx="1" fill="currentColor" />
      </svg>
    </span>
  );
}
