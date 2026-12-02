import React, { useMemo, useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { EmptyState, LoadingRow, Notice } from '../components/Feedback';
import useResource from '../hooks/useResource';
import { useSession } from '../context/SessionContext';
import { dataSource } from '../services/datasource';
import { saveBlob } from '../services/api';
import {
  rooms as demoRooms,
  employees as demoEmployees,
  transactions as demoTransactions
} from '../data/mockData';
import { formatDateShort, formatTimeRange, statusLabel, toIsoDate } from '../utils/format';

const PAGE_SIZE = 10;

function monthBounds() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start: toIsoDate(start), end: toIsoDate(end) };
}

function decorate(transactions, rooms, employees) {
  return transactions.map((trx) => ({
    ...trx,
    roomName: rooms.find((room) => room.id === trx.roomId)?.name || trx.roomId,
    employeeName: employees.find((emp) => emp.id === trx.employeeId)?.name || trx.employeeId
  }));
}

export default function Transactions() {
  const session = useSession();
  const bounds = useMemo(() => monthBounds(), []);

  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState(bounds.start);
  const [endDate, setEndDate] = useState(bounds.end);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [detail, setDetail] = useState(null);
  const [exporting, setExporting] = useState(false);

  const { data, loading, error, demo, reload } = useResource(
    async () => {
      const [transactionsRes, roomsRes, employeesRes] = await Promise.all([
        dataSource.transactions({ startDate, endDate, page, size: PAGE_SIZE }),
        dataSource.rooms(),
        dataSource.employees()
      ]);
      return {
        items: decorate(transactionsRes.items, roomsRes.items, employeesRes.items),
        paging: transactionsRes.paging
      };
    },
    {
      items: decorate(demoTransactions, demoRooms, demoEmployees),
      paging: null
    },
    [page, startDate, endDate]
  );

  const rows = data?.items ?? [];

  const filtered = rows.filter((trx) => {
    if (status && trx.status !== status) return false;
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return (
      trx.id?.toLowerCase().includes(query) ||
      trx.roomName?.toLowerCase().includes(query) ||
      trx.employeeName?.toLowerCase().includes(query)
    );
  });

  const paging = data?.paging;
  const totalRows = paging?.totalRows ?? filtered.length;
  const totalPages = paging?.totalPages ?? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const firstRow = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastRow = (page - 1) * PAGE_SIZE + filtered.length;

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await dataSource.downloadReport({ startDate, endDate, type: 'all' });
      saveBlob(blob, 'reservify-bookings-' + startDate + '_' + endDate + '.csv');
    } catch (err) {
      window.alert(err.message || 'Gagal mengunduh laporan.');
    } finally {
      setExporting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setStartDate(bounds.start);
    setEndDate(bounds.end);
    setPage(1);
  };

  return (
    <MainLayout
      title="Semua Booking"
      subtitle={'Periode ' + formatDateShort(startDate) + ' - ' + formatDateShort(endDate)}
      session={session}
      actions={
        <button type="button" className="btn btn-outline" onClick={handleExport} disabled={exporting}>
          {exporting ? 'Mengunduh...' : 'Ekspor laporan'}
        </button>
      }
    >
      {(demo || error) && (
        <Notice tone={demo ? 'warning' : 'danger'} onRetry={reload}>
          {demo
            ? 'Data demo ditampilkan karena backend tidak terjangkau.'
            : 'Gagal memuat transaksi: ' + error}
        </Notice>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="transaction-search">
          Cari booking
        </label>
        <input
          id="transaction-search"
          type="search"
          className="field field-muted w-full sm:w-72"
          placeholder="Cari ID, ruangan, atau pegawai..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <label className="sr-only" htmlFor="transaction-status">
          Status
        </label>
        <select
          id="transaction-status"
          className="select-field w-full sm:w-44"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:flex sm:w-auto">
          <label className="sr-only" htmlFor="transaction-start">
            Tanggal mulai
          </label>
          <input
            id="transaction-start"
            type="date"
            className="field field-muted min-w-0 sm:w-40"
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value);
              setPage(1);
            }}
          />
          <span className="text-xs text-muted">s/d</span>
          <label className="sr-only" htmlFor="transaction-end">
            Tanggal akhir
          </label>
          <input
            id="transaction-end"
            type="date"
            className="field field-muted min-w-0 sm:w-40"
            value={endDate}
            onChange={(event) => {
              setEndDate(event.target.value);
              setPage(1);
            }}
          />
        </div>

        {(search || status) && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
            Reset filter
          </button>
        )}
      </div>

      <section className="panel mt-6">
        {loading && rows.length === 0 ? (
          <LoadingRow label="Memuat booking..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Tidak ada booking"
            description="Tidak ada data pada rentang tanggal dan status yang dipilih."
            action={
              <button type="button" className="btn btn-outline btn-sm mt-2" onClick={resetFilters}>
                Reset filter
              </button>
            }
          />
        ) : (
          <>
            <div className="divide-y divide-line md:hidden">
              {filtered.map((trx) => (
                <div key={trx.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{trx.id}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {trx.roomName} &bull; {trx.employeeName}
                      </p>
                    </div>
                    <StatusBadge status={trx.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted">
                      {formatDateShort(trx.startTime)} &bull;{' '}
                      {formatTimeRange(trx.startTime, trx.endTime)}
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setDetail(trx)}
                    >
                      Lihat
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Ruangan</th>
                    <th>Pegawai</th>
                    <th>Tanggal</th>
                    <th>Waktu</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((trx) => (
                    <tr key={trx.id}>
                      <td className="font-semibold text-ink">{trx.id}</td>
                      <td>{trx.roomName}</td>
                      <td>{trx.employeeName}</td>
                      <td>{formatDateShort(trx.startTime)}</td>
                      <td>{formatTimeRange(trx.startTime, trx.endTime)}</td>
                      <td>
                        <StatusBadge status={trx.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setDetail(trx)}
                        >
                          Lihat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-6 py-4">
          <p className="text-xs text-muted">
            Menampilkan {firstRow}-{lastRow} dari {totalRows} booking
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              Sebelumnya
            </button>
            <span className="text-xs text-muted">
              {page} dari {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(detail)}
        title={'Booking ' + (detail?.id || '')}
        subtitle={detail ? statusLabel(detail.status) : ''}
        onClose={() => setDetail(null)}
        footer={
          <button type="button" className="btn btn-ghost" onClick={() => setDetail(null)}>
            Tutup
          </button>
        }
      >
        {detail && (
          <div className="space-y-3">
            <div className="detail-row">
              <span className="detail-label">Ruangan</span>
              <span>{detail.roomName}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Pegawai</span>
              <span>{detail.employeeName}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Tanggal</span>
              <span>{formatDateShort(detail.startTime)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Waktu</span>
              <span>{formatTimeRange(detail.startTime, detail.endTime)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Keterangan</span>
              <span>{detail.description || '-'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Status</span>
              <StatusBadge status={detail.status} />
            </div>
          </div>
        )}
      </Modal>
    </MainLayout>
  );
}
