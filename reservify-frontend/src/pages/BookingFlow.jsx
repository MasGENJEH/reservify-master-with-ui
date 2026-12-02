import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { Notice } from '../components/Feedback';
import useResource from '../hooks/useResource';
import { useSession } from '../context/SessionContext';
import { dataSource, isDemoMode } from '../services/datasource';
import {
  rooms as demoRooms,
  facilities as demoFacilities,
  employees as demoEmployees,
  timeSlots as demoTimeSlots
} from '../data/mockData';
import {
  formatDateLong,
  formatMonthYear,
  formatTimeRange,
  monthMatrix,
  toIsoDate,
  toIsoDateTime
} from '../utils/format';

const STEPS = [
  { number: 1, label: 'Pilih Ruangan' },
  { number: 2, label: 'Tanggal & Waktu' },
  { number: 3, label: 'Fasilitas' },
  { number: 4, label: 'Konfirmasi' }
];

const START_HOURS = [9, 10, 11, 12, 13, 14, 15, 16];
const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export default function BookingFlow() {
  const session = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [roomId, setRoomId] = useState(location.state?.roomId || '');
  const [date, setDate] = useState(() => startOfDay(new Date()));
  const [monthCursor, setMonthCursor] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [slotHour, setSlotHour] = useState(null);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const roomsResource = useResource(() => dataSource.rooms(), { items: demoRooms }, []);
  const facilitiesResource = useResource(
    () => dataSource.facilities(),
    { items: demoFacilities },
    []
  );
  const employeesResource = useResource(
    () => dataSource.employees(),
    { items: demoEmployees },
    []
  );

  const dateKey = toIsoDate(date);
  const transactionsResource = useResource(
    () =>
      dataSource.transactions({
        startDate: dateKey,
        endDate: dateKey,
        page: 1,
        size: 100
      }),
    { items: [] },
    [dateKey]
  );

  const rooms = roomsResource.data?.items?.length ? roomsResource.data.items : demoRooms;
  const facilities = facilitiesResource.data?.items?.length
    ? facilitiesResource.data.items
    : demoFacilities;
  const employees = employeesResource.data?.items?.length
    ? employeesResource.data.items
    : demoEmployees;

  const selectedRoom = rooms.find((room) => room.id === roomId) || null;

  const dayBookings = useMemo(() => {
    const items = transactionsResource.data?.items?.length
      ? transactionsResource.data.items
      : isDemoMode()
        ? demoTimeSlots
            .filter((slot) => slot.status === 'booked')
            .map((slot) => ({
              id: 'demo-' + slot.time,
              roomId,
              employeeId: 'emp-001',
              status: 'confirmed',
              startTime: dateKey + 'T' + slot.start + ':00',
              endTime: dateKey + 'T' + slot.end + ':00'
            }))
        : [];
    return items.filter((trx) => trx.roomId === roomId);
  }, [transactionsResource.data, roomId, dateKey]);

  const conflictFor = (hour) => {
    const slotStart = new Date(date);
    slotStart.setHours(hour, 0, 0, 0);
    const slotEnd = new Date(slotStart);
    slotEnd.setHours(hour + 1);

    return dayBookings.find((trx) => {
      const start = new Date(trx.startTime);
      const end = new Date(trx.endTime);
      return slotStart < end && slotEnd > start;
    });
  };

  const conflictName = (trx) =>
    employees.find((emp) => emp.id === trx.employeeId)?.name || 'Pegawai lain';

  const canContinue =
    (step === 1 && Boolean(selectedRoom)) ||
    (step === 2 && slotHour !== null) ||
    step === 3 ||
    step === 4;

  const goNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate('/dashboard');
  };

  const toggleFacility = (id) => {
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const slotStartDate = () => {
    const start = new Date(date);
    start.setHours(slotHour, 0, 0, 0);
    return start;
  };

  const slotEndDate = () => {
    const end = slotStartDate();
    end.setHours(end.getHours() + 1);
    return end;
  };

  const handleSubmit = async () => {
    if (!selectedRoom || slotHour === null) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const payload = {
        employeeId: session?.userId || 'demo-employee',
        roomId: selectedRoom.id,
        description: description || 'Booking ' + selectedRoom.name,
        status: 'pending',
        startTime: toIsoDateTime(slotStartDate()),
        endTime: toIsoDateTime(slotEndDate()),
        roomFacilities: selectedFacilities.map((id) => ({
          facilityId: id,
          quantity: 1,
          description: facilities.find((facility) => facility.id === id)?.name || ''
        }))
      };

      const created = await dataSource.createTransaction(payload);
      setConfirmed(created);
    } catch (err) {
      setSubmitError(err.message || 'Gagal membuat booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetFlow = () => {
    setConfirmed(null);
    setStep(1);
    setSlotHour(null);
    setSelectedFacilities([]);
    setDescription('');
    setSubmitError('');
  };

  const chosenFacilities = facilities.filter((facility) =>
    selectedFacilities.includes(facility.id)
  );

  const availableRooms = rooms.filter(
    (room) => (room.status || '').toLowerCase() === 'available'
  );

  if (confirmed) {
    return (
      <BookingShell session={session}>
        <div className="panel mx-auto max-w-2xl p-6 sm:p-10">
          <span className="flex size-12 items-center justify-center rounded-full border-2 border-success text-xl font-bold text-success">
            ✓
          </span>
          <h1 className="mt-6 text-2xl font-semibold text-ink">Booking terkirim</h1>
          <p className="mt-2 text-sm text-muted">
            Booking <strong className="font-semibold text-ink">{confirmed.id}</strong> dibuat dengan
            status menunggu persetujuan.
          </p>

          <div className="mt-6 space-y-3 rounded-lg border border-line bg-canvas p-5">
            <div className="detail-row">
              <span className="detail-label">Ruangan</span>
              <span className="font-medium text-ink">{selectedRoom?.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Tanggal</span>
              <span>{formatDateLong(date)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Waktu</span>
              <span>{formatTimeRange(slotStartDate(), slotEndDate())}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Fasilitas</span>
              <span className="text-right">
                {chosenFacilities.length
                  ? chosenFacilities.map((facility) => facility.name).join(', ')
                  : '-'}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-line pt-6">
            <button type="button" className="btn btn-ghost" onClick={resetFlow}>
              Booking lagi
            </button>
            <Link to="/transactions" className="btn btn-primary">
              Lihat daftar booking
            </Link>
          </div>
        </div>
      </BookingShell>
    );
  }

  return (
    <BookingShell session={session}>
      <div className="panel p-5 sm:p-8">
        <ol className="mb-8 flex items-center gap-2 sm:gap-3">
          {STEPS.map((item, index) => {
            const done = item.number < step;
            const active = item.number === step;
            return (
              <React.Fragment key={item.number}>
                <li
                  className="flex min-w-0 items-center gap-2"
                  aria-current={active ? 'step' : undefined}
                >
                  <span
                    className={
                      'flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ' +
                      (done || active
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-white text-muted')
                    }
                  >
                    {done ? '✓' : item.number}
                  </span>
                  <span
                    className={
                      'sr-only text-xs font-medium sm:not-sr-only sm:block sm:truncate ' +
                      (active ? 'font-semibold text-brand' : 'text-muted')
                    }
                  >
                    {item.label}
                  </span>
                </li>
                {index < STEPS.length - 1 && (
                  <li
                    aria-hidden="true"
                    className={
                      'h-0.5 min-w-3 flex-1 rounded-full ' +
                      (item.number < step ? 'bg-brand' : 'bg-line')
                    }
                  />
                )}
              </React.Fragment>
            );
          })}
        </ol>

        {(roomsResource.demo || facilitiesResource.demo || transactionsResource.error) && (
          <Notice tone="info" onRetry={transactionsResource.reload}>
            Mode demo aktif: ketersediaan dan bentrok jadwal memakai contoh data.
          </Notice>
        )}

        {step === 1 && (
          <section>
            <h2 className="text-xl font-semibold text-ink">Pilih ruangan</h2>
            <p className="mt-2 mb-6 text-sm text-muted">
              Hanya ruangan berstatus tersedia yang bisa dipesan.
            </p>

            {availableRooms.length === 0 ? (
              <p className="rounded-md border border-line bg-canvas px-4 py-6 text-sm text-muted">
                Tidak ada ruangan tersedia saat ini. Cek status ruangan di menu Ruangan.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {availableRooms.map((room) => {
                  const selected = room.id === roomId;
                  return (
                    <button
                      type="button"
                      key={room.id}
                      aria-pressed={selected}
                      className={
                        'booking-room-option rounded-lg border p-4 text-left transition-colors ' +
                        (selected
                          ? 'border-brand bg-brand/5'
                          : 'border-line bg-white hover:border-brand/60 hover:bg-canvas')
                      }
                      onClick={() => {
                        setRoomId(room.id);
                        setSlotHour(null);
                      }}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="text-sm font-semibold text-ink">{room.name}</span>
                        {selected && <span className="badge badge-primary">Dipilih</span>}
                      </span>
                      <span className="mt-1 block text-xs text-muted">
                        {room.room_type || 'Meeting'} &bull; Kapasitas {room.capacity} orang
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {step === 2 && (
          <section>
            <h2 className="text-xl font-semibold text-ink">Pilih tanggal &amp; waktu</h2>
            <p className="mt-2 mb-6 text-sm text-muted">
              Slot yang sudah dipakai ditandai beserta nama pemesannya.
            </p>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    className="flex size-8 items-center justify-center rounded-md border border-line text-lg text-muted hover:border-brand hover:text-brand"
                    onClick={() =>
                      setMonthCursor(
                        new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1)
                      )
                    }
                    aria-label="Bulan sebelumnya"
                  >
                    ‹
                  </button>
                  <span className="text-sm font-semibold text-ink">
                    {formatMonthYear(monthCursor)}
                  </span>
                  <button
                    type="button"
                    className="flex size-8 items-center justify-center rounded-md border border-line text-lg text-muted hover:border-brand hover:text-brand"
                    onClick={() =>
                      setMonthCursor(
                        new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1)
                      )
                    }
                    aria-label="Bulan berikutnya"
                  >
                    ›
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      className="pb-1 text-center text-[11px] font-semibold text-muted"
                    >
                      {day}
                    </span>
                  ))}
                  {monthMatrix(monthCursor.getFullYear(), monthCursor.getMonth()).map(
                    (cell, index) => {
                      if (!cell) return <span key={'empty-' + index} />;
                      const iso = toIsoDate(cell);
                      const isSelected = iso === dateKey;
                      const isPast = cell < startOfDay(new Date());
                      return (
                        <button
                          type="button"
                          key={iso}
                          disabled={isPast}
                          aria-pressed={isSelected}
                          aria-label={formatDateLong(cell)}
                          className={
                            'flex aspect-square items-center justify-center rounded-md text-xs font-medium transition-colors ' +
                            (isSelected
                              ? 'bg-brand font-semibold text-white'
                              : isPast
                                ? 'text-muted/40'
                                : 'text-ink hover:bg-brand/10 hover:text-brand')
                          }
                          onClick={() => {
                            setDate(startOfDay(cell));
                            setSlotHour(null);
                          }}
                        >
                          {cell.getDate()}
                        </button>
                      );
                    }
                  )}
                </div>

                <p className="mt-4 border-t border-line pt-4 text-xs text-muted">
                  Tanggal terpilih:{' '}
                  <span className="font-semibold text-ink">{formatDateLong(date)}</span>
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-ink">Slot waktu tersedia</h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {START_HOURS.map((hour) => {
                    const conflict = conflictFor(hour);
                    const selected = slotHour === hour;
                    const label =
                      String(hour).padStart(2, '0') +
                      ':00-' +
                      String(hour + 1).padStart(2, '0') +
                      ':00';

                    return (
                      <button
                        type="button"
                        key={hour}
                        disabled={Boolean(conflict)}
                        aria-pressed={selected}
                        onClick={() => setSlotHour(hour)}
                        className={
                          'time-slot flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors ' +
                          (conflict
                            ? 'cursor-not-allowed border-line bg-canvas'
                            : selected
                              ? 'border-brand bg-brand/5'
                              : 'border-line bg-white hover:border-brand/60 hover:bg-canvas')
                        }
                      >
                        <span className="text-sm font-semibold text-ink">{label}</span>
                        {conflict ? (
                          <span className="badge badge-danger max-w-full truncate">
                            Booked by {conflictName(conflict)}
                          </span>
                        ) : (
                          <span className="badge badge-success">
                            {selected ? 'Dipilih' : 'Available'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section>
            <h2 className="text-xl font-semibold text-ink">Fasilitas tambahan</h2>
            <p className="mt-2 mb-6 text-sm text-muted">
              Pilih fasilitas yang dibutuhkan. Boleh dilewati jika tidak perlu.
            </p>

            {facilities.length === 0 ? (
              <p className="rounded-md border border-line bg-canvas px-4 py-6 text-sm text-muted">
                Belum ada fasilitas terdaftar.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {facilities.map((facility) => (
                  <label
                    key={facility.id}
                    className="facility-option flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-brand/60"
                  >
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={selectedFacilities.includes(facility.id)}
                      onChange={() => toggleFacility(facility.id)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{facility.name}</span>
                      <span className="block text-xs text-muted">
                        {facility.quantity} unit tersedia
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}

            <div className="mt-6">
              <label className="label-xs mb-1.5" htmlFor="booking-description">
                Keterangan (opsional)
              </label>
              <input
                id="booking-description"
                className="field"
                placeholder="Contoh: Rapat sprint mingguan"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
          </section>
        )}

        {step === 4 && (
          <section>
            <h2 className="text-xl font-semibold text-ink">Konfirmasi booking</h2>
            <p className="mt-2 mb-6 text-sm text-muted">
              Periksa kembali rincian sebelum mengirim permintaan booking.
            </p>

            <div className="space-y-3 rounded-lg border border-line bg-canvas p-5">
              <div className="detail-row">
                <span className="detail-label">Ruangan</span>
                <span className="font-medium text-ink">{selectedRoom?.name || '-'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Tipe</span>
                <span>
                  {selectedRoom?.room_type || '-'} &bull; {selectedRoom?.capacity || '-'} orang
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Tanggal</span>
                <span>{formatDateLong(date)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Waktu</span>
                <span>
                  {slotHour !== null ? formatTimeRange(slotStartDate(), slotEndDate()) : '-'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Fasilitas</span>
                <span className="text-right">
                  {chosenFacilities.length
                    ? chosenFacilities.map((facility) => facility.name).join(', ')
                    : 'Tidak ada'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Keterangan</span>
                <span className="text-right">{description || '-'}</span>
              </div>
            </div>

            {submitError && (
              <p
                role="alert"
                className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                {submitError}
              </p>
            )}
          </section>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
          <button type="button" className="btn btn-ghost" onClick={goBack}>
            {step === 1 ? 'Batal' : 'Kembali'}
          </button>

          {step < 4 ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canContinue}
              onClick={goNext}
            >
              Lanjut
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? 'Mengirim...' : 'Konfirmasi booking'}
            </button>
          )}
        </div>
      </div>
    </BookingShell>
  );
}

function BookingShell({ session, children }) {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link to="/dashboard" className="flex items-center gap-3">
            <Logo className="size-10 rounded-lg bg-brand p-2 text-white" />
            <span>
              <strong className="block text-sm font-bold tracking-wide text-brand">RESERVIFY</strong>
              <span className="block text-[11px] text-muted">Booking ruangan</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden text-xs text-muted sm:block">{session?.name || 'Admin'}</span>
            <Link to="/dashboard" className="btn btn-ghost btn-sm">
              Kembali ke dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
