import React from 'react';

const TONE = {
  info: 'border-blue-200 bg-blue-50 text-brand',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-red-200 bg-red-50 text-red-700'
};

export function Notice({ tone = 'info', children, onRetry, retryLabel = 'Muat ulang' }) {
  return (
    <div
      className={
        'mb-6 flex flex-wrap items-center justify-between gap-4 rounded-md border px-4 py-3 text-[13px] ' +
        TONE[tone]
      }
    >
      <div className="flex-1">{children}</div>
      {onRetry && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <p className="text-base font-semibold text-ink">{title}</p>
      {description && <p className="max-w-md text-xs text-muted">{description}</p>}
      {action}
    </div>
  );
}

export function LoadingRow({ label = 'Memuat data...' }) {
  return <p className="px-6 py-6 text-center text-xs text-muted">{label}</p>;
}
