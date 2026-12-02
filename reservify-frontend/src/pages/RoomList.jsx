import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import RoomCard from "../components/RoomCard";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import { EmptyState, LoadingRow, Notice } from "../components/Feedback";
import useResource from "../hooks/useResource";
import { useSession } from "../context/SessionContext";
import { dataSource } from "../services/datasource";
import { rooms as demoRooms } from "../data/mockData";
import { statusLabel } from "../utils/format";

const STATUS_FILTERS = ["available", "booked", "maintenance"];
const EMPTY_FORM = { name: "", room_type: "Conference", capacity: 10, status: "available" };

export default function RoomList() {
  const session = useSession();
  const navigate = useNavigate();
  const isAdmin = (session?.role || "admin") === "admin";

  const { data, loading, error, demo, reload } = useResource(
    () => dataSource.rooms({ page, rowsPerPage }),
    { items: demoRooms },
    [page, rowsPerPage]
  );

  const [paging, setPaging] = useState({ page: 1, rowsPerPage: 10 });

  const rooms = [...createdRooms, ...(data?.items ?? demoRooms)];

  const roomTypes = Array.from(new Set(rooms.map((room) => room.room_type).filter(Boolean)));

  const visibleRooms = rooms.filter((room) => {
    if (statusFilters.length && !statusFilters.includes((room.status || "").toLowerCase())) {
      return false;
    }
    if (typeFilters.length && !typeFilters.includes(room.room_type)) {
      return false;
    }
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return (
      room.name?.toLowerCase().includes(query) || room.room_type?.toLowerCase().includes(query)
    );
  });

  const activeFilterCount = statusFilters.length + typeFilters.length;

  const toggleStatus = (status) => {
    setStatusFilters((prev) =>
      prev.includes(status) ? prev.filter((item) => item !== status) : [...prev, status]
    );
  };

  const toggleType = (type) => {
    setTypeFilters((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const resetFilters = () => {
    setStatusFilters([]);
    setTypeFilters([]);
    setSearch("");
  };

  const openForm = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setFormOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: name === "capacity" ? Number(value) : value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const created = await dataSource.createRoom(form);
      setCreatedRooms((prev) => [created, ...prev]);
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message || "Gagal menambah ruangan.");
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(visibleRooms.length / paging.rowsPerPage));
  const totalItems = visibleRooms.length;

  const visibleItems = visibleRooms.slice(
    (paging.page - 1) * paging.rowsPerPage,
    paging.page * paging.rowsPerPage
  );

  const handlePageChange = (page) => {
    setPaging((prev) => ({ ...prev, page }));
  };

  const handleRowsPerPageChange = (event) => {
    const newRows = Number(event.target.value);
    setPaging({
      page: 1,
      rowsPerPage: newRows,
    });
  };

  return (
    <MainLayout
      title="Ruangan"
      subtitle={rooms.length + " ruangan terdaftar"}
      session={session}
      actions={
        isAdmin ? (
          <button type="button" className="btn btn-primary" onClick={openForm}>
            Tambah ruangan
          </button>
        ) : null
      }
    >
      {(demo || error) && (
        <Notice tone={demo ? "warning" : "danger"} onRetry={reload}>
          {demo
            ? "Data demo ditampilkan. Perubahan hanya tersimpan selama halaman terbuka."
            : "Gagal memuat ruangan: " + error}
        </Notice>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="lg:w-64 lg:shrink-0">
          <button
            type="button"
            className="btn btn-ghost w-full lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls="room-filters"
            onClick={() => setFiltersOpen((prev) => !prev)}
          >
            Filter status &amp; tipe
            {activeFilterCount > 0 && <span className="badge badge-primary">{activeFilterCount}</span>}
          </button>

          <aside
            id="room-filters"
            className={
              (filtersOpen ? "mt-4 block " : "hidden ") +
              "panel p-5 lg:sticky lg:top-24 lg:mt-0 lg:block"
            }
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">Filter</h3>
              {(activeFilterCount > 0 || search) && (
                <button
                  type="button"
                  className="text-xs font-medium text-brand hover:underline"
                  onClick={resetFilters}
                >
                  Reset
                </button>
              )}
            </div>

            <div className="mb-5 space-y-2.5 border-b border-line pb-5">
              <h4 className="text-xs font-semibold text-muted">Status</h4>
              {STATUS_FILTERS.map((status) => (
                <label
                  key={status}
                  className="flex min-h-8 cursor-pointer items-center gap-2 text-sm text-muted"
                >
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={statusFilters.includes(status)}
                    onChange={() => toggleStatus(status)}
                  />
                  <span>{statusLabel(status)}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-muted">Tipe ruangan</h4>
              {roomTypes.length === 0 && <span className="text-xs text-muted">Belum ada data</span>}
              {roomTypes.map((type) => (
                <label
                  key={type}
                  className="flex min-h-8 cursor-pointer items-center gap-2 text-sm text-muted"
                >
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={typeFilters.includes(type)}
                    onChange={() => toggleType(type)}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </aside>
        </div>

        <div className="min-w-0 flex-1">
          <label className="sr-only" htmlFor="room-search">
            Cari ruangan
          </label>
          <input
            id="room-search"
            type="search"
            className="field field-muted"
            placeholder="Cari ruangan berdasarkan nama atau tipe..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <p className="my-3 text-xs text-muted">
            Menampilkan {visibleItems.length} dari {totalItems} ruangan
          </p>

          {loading && rooms.length === 0 ? (
            <LoadingRow label="Memuat ruangan..." />
          ) : visibleRooms.length === 0 ? (
            <div className="card">
              <EmptyState
                title="Tidak ada ruangan yang cocok"
                description="Ubah kata kunci atau filter untuk melihat ruangan lain."
                action={
                  <button
                    type="button"
                    className="btn btn-outline btn-sm mt-2"
                    onClick={resetFilters}
                  >
                    Reset filter
                  </button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {visibleItems.map((room) => (
                <RoomCard key={room.id} room={room} onView={setDetail} />
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted">Halaman </p>
              <select
                className="select-field w-auto mr-2"
                value={paging.page}
                onChange={(event) => handlePageChange(Number(event.target.value))}
              >
                {[...Array(totalPages).keys()].map((i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted">dari {totalPages}</p>
            </div>

            <div>
              <p className="text-xs text-muted">Baris per halaman </p>
              <select
                className="select-field w-auto"
                value={paging.rowsPerPage}
                onChange={handleRowsPerPageChange}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(detail)}
        title={detail?.name || "Detail ruangan"}
        subtitle={detail ? statusLabel(detail.status) : ""}
        onClose={() => setDetail(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDetail(null)}>
              Tutup
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={detail?.status !== "available"}
              onClick={() => navigate("/booking", { state: { roomId: detail.id } })}
            >
              Booking ruangan ini
            </button>
          </>
        }
      >
        {detail && (
          <div className="space-y-3">
            <div className="detail-row">
              <span className="detail-label">Tipe</span>
              <span>{detail.room_type || "-"}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Kapasitas</span>
              <span>{detail.capacity} orang</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Status</span>
              <StatusBadge status={detail.status} />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={formOpen}
        title="Tambah ruangan"
        subtitle="Data ruangan baru untuk sistem booking"
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)}>
              Batal
            </button>
            <button type="submit" form="room-form" className="btn btn-primary" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan ruangan"}
            </button>
          </>
        }
      >
        <form id="room-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-xs mb-1.5" htmlFor="room-name">
              Nama ruangan
            </label>
            <input
              id="room-name"
              name="name"
              className="field"
              value={form.name}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-xs mb-1.5" htmlFor="room-type">
                Tipe
              </label>
              <select
                id="room-type"
                name="room_type"
                className="select-field"
                value={form.room_type}
                onChange={handleChange}
              >
                <option>Conference</option>
                <option>Meeting</option>
                <option>Training</option>
                <option>Boardroom</option>
              </select>
            </div>

            <div>
              <label className="label-xs mb-1.5" htmlFor="room-capacity">
                Kapasitas
              </label>
              <input
                id="room-capacity"
                name="capacity"
                type="number"
                min={1}
                className="field"
                value={form.capacity}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="label-xs mb-1.5" htmlFor="room-status">
              Status
            </label>
            <select
              id="room-status"
              name="status"
              className="select-field"
              value={form.status}
              onChange={handleChange}
            >
              <option value="available">Available</option>
              <option value="booked">Booked</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          {formError && <p className="text-xs text-danger">{formError}</p>}
        </form>
      </Modal>
    </MainLayout>
  );
}