import React, { useMemo, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { LoadingRow, Notice } from "../components/Feedback";
import StatusBadge from "../components/StatusBadge";
import useResource from "../hooks/useResource";
import { useSession } from "../context/SessionContext";
import { dataSource } from "../services/datasource";
import { saveBlob } from "../services/api";
import {
  employees as demoEmployees,
  rooms as demoRooms,
  transactions as demoTransactions
} from "../data/mockData";
import { formatDateShort, formatTimeRange, toIsoDate } from "../utils/format";

const RANGES = [
  { id: "this-month", label: "Bulan ini" },
  { id: "last-month", label: "Bulan lalu" },
  { id: "last-7", label: "7 hari terakhir" },
  { id: "last-30", label: "30 hari terakhir" }
];

const TYPES = [
  { id: "all", label: "Ringkasan semua booking" },
  { id: "room", label: "Utilisasi per ruangan" },
  { id: "employee", label: "Booking per pegawai" }
];

function rangeFor(id) {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let start = new Date(end);

  if (id === "this-month") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end.setTime(new Date(now.getFullYear(), now.getMonth() + 1, 0).getTime());
  }
  if (id === "last-month") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    end.setTime(new Date(now.getFullYear(), now.getMonth(), 0).getTime());
  }
  if (id === "last-7") start.setDate(start.getDate() - 6);
  if (id === "last-30") start.setDate(start.getDate() - 29);

  return { start: toIsoDate(start), end: toIsoDate(end) };
}

function summarize(transactions) {
  return {
    totalBookings: transactions.length,
    confirmed: transactions.filter((trx) => trx.status === "confirmed").length,
    pending: transactions.filter((trx) => trx.status === "pending").length,
    cancelled: transactions.filter((trx) => trx.status === "cancelled").length
  };
}

function hoursOf(trx) {
  const start = new Date(trx.startTime).getTime();
  const end = new Date(trx.endTime).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return (end - start) / 3600000;
}

function groupByRoom(transactions, rooms) {
  const map = new Map();
  transactions.forEach((trx) => {
    const current = map.get(trx.roomId) || { key: trx.roomId, count: 0, hours: 0 };
    current.count += 1;
    current.hours += hoursOf(trx);
    map.set(trx.roomId, current);
  });

  return [...map.values()]
    .map((row) => ({
      ...row,
      label: rooms.find((room) => room.id === row.key)?.name || row.key
    }))
    .sort((a, b) => b.count - a.count);
}

function groupByEmployee(transactions, employees) {
  const map = new Map();
  transactions.forEach((trx) => {
    const current = map.get(trx.employeeId) || {
      key: trx.employeeId,
      count: 0,
      rooms: new Set()
    };
    current.count += 1;
    current.rooms.add(trx.roomId);
    map.set(trx.employeeId, current);
  });

  return [...map.values()]
    .map((row) => ({
      key: row.key,
      count: row.count,
      rooms: row.rooms.size,
      label: employees.find((emp) => emp.id === row.key)?.name || row.key
    }))
    .sort((a, b) => b.count - a.count);
}

function EmptyReport() {
  return (
    <p className="px-6 py-8 text-center text-xs text-muted">Belum ada booking pada periode ini.</p>
  );
}

function RoomsTable({ rows }) {
  if (!rows.length) return <EmptyReport />;

  return (
    <>
      <div className="divide-y divide-line sm:hidden">
        {rows.map((row) => (
          <div key={row.key} className="px-4 py-3">
            <p className="text-sm font-medium text-ink">{row.label}</p>
            <p className="mt-0.5 text-xs text-muted">
              {row.count} booking &bull; {row.hours.toFixed(1)} jam terpakai
            </p>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto sm:block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ruangan</th>
              <th>Booking</th>
              <th>Jam terpakai</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td className="font-semibold text-ink">{row.label}</td>
                <td>{row.count}</td>
                <td>{row.hours.toFixed(1)} jam</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function EmployeesTable({ rows }) {
  if (!rows.length) return <EmptyReport />;

  return (
    <>
      <div className="divide-y divide-line sm:hidden">
        {rows.map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-3 px-4 py-3">
            <p className="text-sm font-medium text-ink">{row.label}</p>
            <p className="text-right text-xs text-muted">
              {row.count} booking
              <br />
              {row.rooms} ruangan
            </p>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto sm:block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Pegawai</th>
              <th>Booking</th>
              <th>Ruangan berbeda</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td className="font-semibold text-ink">{row.label}</td>
                <td>{row.count}</td>
                <td>{row.rooms}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function RecentTable({ rows }) {
  if (!rows.length) return <EmptyReport />;

  return (
    <>
      <div className="divide-y divide-line sm:hidden">
        {rows.map((trx) => (
          <div key={trx.id} className="px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-ink">{trx.id}</p>
              <StatusBadge status={trx.status} />
            </div>
            <p className="mt-0.5 text-xs text-muted">
              {trx.roomName} &bull; {formatDateShort(trx.startTime)}
            </p>
            <p className="text-xs text-muted">
              {formatTimeRange(trx.startTime, trx.endTime)}
            </p>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto sm:block">
        <table className="data-table">
          <thead>
            <tr>
              <th>Booking</th>
              <th>Ruangan</th>
              <th>Tanggal</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((trx) => (
              <tr key={trx.id}>
                <td className="font-semibold text-ink">{trx.id}</td>
                <td>{trx.roomName}</td>
                <td>
                  {formatDateShort(trx.startTime)} &bull;{" "}
                  {formatTimeRange(trx.startTime, trx.endTime)}
                </td>
                <td>
                  <StatusBadge status={trx.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Reports() {
  const session = useSession();
  const [rangeId, setRangeId] = useState("this-month");
  const [type, setType] = useState("all");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const range = useMemo(() => rangeFor(rangeId), [rangeId]);

  const [paging, setPaging] = useState({ page: 1, rowsPerPage: 20 });
  const { page, rowsPerPage } = paging;

  const { data, loading, error, demo, reload } = useResource(
    async () => {
      const [transactionsRes, roomsRes] = await Promise.all([
        dataSource.transactions({
          startDate: range.start,
          endDate: range.end,
          page,
          rowsPerPage
        }),
        dataSource.rooms({ page, rowsPerPage })
      ]);
      return {
        items: transactionsRes.items,
        rooms: roomsRes.items,
        paging: transactionsRes.paging
      };
    },
    { items: demoTransactions, rooms: demoRooms, employees: demoEmployees },
    [range.start, range.end, page, rowsPerPage]
  );

  const items = data?.items ?? [];
  const rooms = data?.rooms ?? demoRooms;
  const employees = data?.employees ?? demoEmployees;
  const stats = summarize(items);

  const roomsBreakdown = groupByRoom(items, rooms);
  const employeesBreakdown = groupByEmployee(items, employees);
  const recent = [...items]
    .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
    .slice(0, 5);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError("");
    try {
      const blob = await dataSource.downloadReport({
        startDate: range.start,
        endDate: range.end,
        type
      });
      saveBlob(blob, "reservify-report-" + type + "-" + range.start + "_" + range.end + ".csv");
    } catch (err) {
      setDownloadError(err.message || "Gagal mengunduh laporan.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <MainLayout
      title="Laporan Booking"
      subtitle={formatDateShort(range.start) + " - " + formatDateShort(range.end)}
      session={session}
    >
      {(demo || error) && (
        <Notice tone={demo ? "warning" : "danger"} onRetry={reload}>
          {demo
            ? "Pratinjau memakai data demo; unduhan akan dibuat dari data contoh."
            : "Gagal memuat pratinjau: " + error}
        </Notice>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[420px_1fr]">
        <section className="card">
          <h2 className="mb-6 text-lg font-semibold text-ink">Buat laporan</h2>

          <div className="mb-4">
            <label className="label-xs mb-1.5" htmlFor="report-range">
              Rentang tanggal
            </label>
            <select
              id="report-range"
              className="select-field"
              value={rangeId}
              onChange={(event) => setRangeId(event.target.value)}
            >
              {RANGES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-muted">
              {formatDateShort(range.start)} &ndash; {formatDateShort(range.end)}
            </p>
          </div>

          <div className="mb-4">
            <label className="label-xs mb-1.5" htmlFor="report-type">
              Jenis laporan
            </label>
            <select
              id="report-type"
              className="select-field"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              {TYPES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-muted">
              Pratinjau di samping mengikuti jenis laporan yang dipilih.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-accent mt-2 h-12 w-full"
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? "Menyiapkan..." : "Unduh laporan"}
          </button>

          {downloadError && <p className="mt-3 text-xs text-danger">{downloadError}</p>}
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">Pratinjau</h3>
            <p className="text-xs text-muted">
              {formatDateShort(range.start)} &ndash; {formatDateShort(range.end)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg border border-line bg-white p-6 sm:grid-cols-4">
            <div>
              <p className="text-3xl leading-none font-bold text-ink">
                {stats.totalBookings}
              </p>
              <p className="mt-1.5 text-xs text-muted">Total booking</p>
            </div>
            <div>
              <p className="text-3xl leading-none font-bold text-success">
                {stats.confirmed}
              </p>
              <p className="mt-1.5 text-xs text-muted">Confirmed</p>
            </div>
            <div>
              <p className="text-3xl leading-none font-bold text-warning">
                {stats.pending}
              </p>
              <p className="mt-1.5 text-xs text-muted">Pending</p>
            </div>
            <div>
              <p className="text-3xl leading-none font-bold text-danger">
                {stats.cancelled}
              </p>
              <p className="mt-1.5 text-xs text-muted">Cancelled</p>
            </div>
          </div>

          <section className="panel mt-6">
            <div className="border-b border-line px-6 py-4">
              <h4 className="text-sm font-semibold text-ink">
                {type === "room"
                  ? "Utilisasi per ruangan"
                  : type === "employee"
                    ? "Booking per pegawai"
                    : "Booking terbaru"}
              </h4>
            </div>

            {loading && items.length === 0 ? (
              <LoadingRow label="Menghitung pratinjau..." />
            ) : type === "room" ? (
              <RoomsTable rows={roomsBreakdown} />
            ) : type === "employee" ? (
              <EmployeesTable rows={employeesBreakdown} />
            ) : (
              <RecentTable rows={recent} />
            )}
          </section>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted">Halaman </p>
              <select
                className="select-field w-auto mr-2"
                value={paging.page}
                onChange={(event) => setPaging({ ...paging, page: Number(event.target.value) })}
              >
                {[...Array(Math.max(1, Math.ceil(items.length / paging.rowsPerPage))).keys()].map((i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted">dari {Math.max(1, Math.ceil(items.length / paging.rowsPerPage))}</p>
            </div>

            <div>
              <p className="text-xs text-muted">Baris per halaman </p>
              <select
                className="select-field w-auto"
                value={paging.rowsPerPage}
                onChange={(event) => setPaging({ ...paging, rowsPerPage: Number(event.target.value) })}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <p className="mt-4 text-xs text-muted">
            Unduhan berisi rincian booking (ID, ruangan, pegawai, tanggal, waktu, status) dalam
            format CSV.
          </p>
        </section>
      </div>
    </MainLayout>
  );
}