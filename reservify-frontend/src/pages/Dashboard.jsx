import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingRow, Notice } from '../components/Feedback';
import useResource from '../hooks/useResource';
import { useSession } from '../context/SessionContext';
import { dataSource, isDemoMode } from '../services/datasource';
import {
  rooms as demoRooms,
  employees as demoEmployees,
  transactions as demoTransactions
} from '../data/mockData';
import { formatTimeRange, toIsoDate } from '../utils/format';

function buildDashboard(rooms, employees, transactions) {
  const schedule = transactions.map((trx) => ({
    id: trx.id,
    room: rooms.find((room) => room.id === trx.roomId)?.name || trx.roomId,
    employee: employees.find((emp) => emp.id === trx.employeeId)?.name || trx.employeeId,
    time: formatTimeRange(trx.startTime, trx.endTime),
    status: trx.status
  }));

  return {
    stats: {
      totalRooms: rooms.length,
      bookingsToday: transactions.length,
      activeEmployees: employees.length,
      pendingApprovals: transactions.filter((trx) => trx.status === 'pending').length
    },
    schedule
  };
}

function fallbackDashboard() {
  const today = toIsoDate(new Date());
  const todayTransactions = demoTransactions.filter(
    (trx) => trx.startTime.slice(0, 10) === today
  );
  return buildDashboard(
    demoRooms,
    demoEmployees,
    todayTransactions.length ? todayTransactions : demoTransactions
  );
}

export default function Dashboard() {
  const session = useSession();
  const [fallback] = useState(fallbackDashboard);
  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  );

  const { data, loading, error, demo, reload } = useResource(
    async () => {
      const today = toIsoDate(new Date());
      const [roomsRes, employeesRes] = await Promise.all([
        dataSource.rooms(),
        dataSource.employees()
      ]);

      let transactionsRes;
      if (isDemoMode()) {
        transactionsRes = await dataSource.transactions({ startDate: today, endDate: today });
        if (transactionsRes.items.length === 0) {
          transactionsRes = await dataSource.transactions({});
        }
      } else {
        transactionsRes = await dataSource.transactions({
          startDate: today,
          endDate: today,
          page: 1,
          size: 50
        });
      }

      return buildDashboard(roomsRes.items, employeesRes.items, transactionsRes.items);
    },
    fallback,
    []
  );

  const stats = data?.stats || fallback.stats;
  const schedule = data?.schedule || [];
  const isAdmin = (session?.role || 'admin') === 'admin';

  return (
    <MainLayout
      title="Dashboard"
      subtitle={'Ringkasan aktivitas ' + todayLabel}
      session={session}
      actions={
        <Link to="/booking" className="btn btn-primary">
          Booking baru
        </Link>
      }
    >
      {(demo || error) && (
        <Notice tone={demo ? 'warning' : 'danger'} onRetry={reload}>
          {demo
            ? 'Menampilkan data demo karena backend tidak terjangkau. Jalankan server Go untuk data asli.'
            : 'Gagal memuat data: ' + error}
        </Notice>
      )}

      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard label="Total ruangan" value={stats.totalRooms} />
        <StatCard label="Booking hari ini" value={stats.bookingsToday} />
        <StatCard label="Pegawai aktif" value={stats.activeEmployees} />
        <StatCard label="Menunggu persetujuan" value={stats.pendingApprovals} />
      </div>

      <section className="panel mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 p-6">
          <h2 className="text-lg font-semibold text-ink">Jadwal hari ini</h2>
          <Link
            to="/transactions"
            className="inline-block py-2 text-xs font-medium text-brand hover:underline"
          >
            Lihat semua booking
          </Link>
        </div>

        {loading ? (
          <LoadingRow label="Memuat jadwal..." />
        ) : schedule.length === 0 ? (
          <EmptyState
            title="Belum ada jadwal hari ini"
            description="Booking yang dibuat hari ini akan muncul di sini."
            action={
              <Link to="/booking" className="btn btn-outline btn-sm mt-2">
                Buat booking
              </Link>
            }
          />
        ) : (
          <>
            <div className="divide-y divide-line border-t border-line sm:hidden">
              {schedule.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">{item.room}</p>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {item.time} &bull; {item.employee}
                  </p>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto sm:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ruangan</th>
                    <th>Waktu</th>
                    <th>Pegawai</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold text-ink">{item.room}</td>
                      <td>{item.time}</td>
                      <td>{item.employee}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <div className="card flex flex-col items-start gap-2">
          <h3 className="text-lg font-semibold text-ink">Kelola ruangan</h3>
          <p className="text-xs text-muted">
            {stats.totalRooms} ruangan terdaftar, cek status ketersediaannya.
          </p>
          <Link to="/rooms" className="btn btn-outline btn-sm mt-2">
            Buka daftar ruangan
          </Link>
        </div>

        <div className="card flex flex-col items-start gap-2">
          <h3 className="text-lg font-semibold text-ink">Booking baru</h3>
          <p className="text-xs text-muted">
            Pilih ruangan, tanggal, dan fasilitas dalam satu alur.
          </p>
          <Link to="/booking" className="btn btn-outline btn-sm mt-2">
            Mulai booking
          </Link>
        </div>

        {isAdmin && (
          <div className="card flex flex-col items-start gap-2">
            <h3 className="text-lg font-semibold text-ink">Laporan</h3>
            <p className="text-xs text-muted">
              Unduh rekap booking per periode dalam format CSV.
            </p>
            <Link to="/reports" className="btn btn-outline btn-sm mt-2">
              Buat laporan
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
