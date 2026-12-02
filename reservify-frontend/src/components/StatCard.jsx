import React from 'react';

export default function StatCard({ label, value, hint }) {
  return (
    <div className="card min-w-0 p-4 sm:p-6">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-2 text-3xl leading-none font-bold text-ink sm:text-4xl">{value}</p>
      {hint && <p className="mt-2 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}
