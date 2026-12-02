import React from 'react';
import StatusBadge from './StatusBadge';

export default function RoomCard({ room, onView }) {
  return (
    <article className="flex flex-col rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand/60">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-base font-semibold text-ink">{room.name}</h3>
        <StatusBadge status={room.status} />
      </div>

      <dl className="mt-4 space-y-2 border-t border-line pt-4 text-xs">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted">Tipe</dt>
          <dd className="text-right font-medium text-ink">{room.room_type || 'Meeting'}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted">Kapasitas</dt>
          <dd className="text-right font-medium text-ink">{room.capacity} orang</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn btn-outline btn-sm mt-5 w-full"
        onClick={() => onView?.(room)}
      >
        Lihat detail
      </button>
    </article>
  );
}
