import React, { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import Modal from "../components/Modal";
import { EmptyState, LoadingRow, Notice } from "../components/Feedback";
import useResource from "../hooks/useResource";
import { useSession } from "../context/SessionContext";
import { dataSource } from "../services/datasource";
import { facilities as demoFacilities } from "../data/mockData";

const EMPTY_FORM = { name: "", quantity: 1 };

export default function Facilities() {
  const session = useSession();
  const isAdmin = (session?.role || "admin") === "admin";

  const [paging, setPaging] = useState({ page: 1, rowsPerPage: 10 });

  const { data, loading, error, demo, reload } = useResource(
    () => dataSource.facilities({ page, rowsPerPage }),
    { items: demoFacilities },
    [page, rowsPerPage]
  );

  const [createdFacilities, setCreatedFacilities] = useState([]);

  const items = [...createdFacilities, ...(data?.items ?? demoFacilities)];
  const visible = items.filter((item) =>
    item.name?.toLowerCase().includes(search?.trim()?.toLowerCase())
  );
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / paging.rowsPerPage));

  const visibleItems = totalItems === 0
    ? []
    : items.slice((paging.page - 1) * paging.rowsPerPage, paging.page * paging.rowsPerPage);

  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    setSearch(event.target.value);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const created = await dataSource.createFacility(form);
      setCreatedFacilities((prev) => [created, ...prev]);
      setFormOpen(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err.message || "Gagal menambah fasilitas.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout
      title="Fasilitas"
      subtitle={totalItems + " jenis fasilitas"}
      session={session}
      actions={
        isAdmin ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError("");
              setFormOpen(true);
            }}
          >
            Tambah fasilitas
          </button>
        ) : null
      }
    >
      {(demo || error) && (
        <Notice tone={demo ? "warning" : "danger"} onRetry={reload}>
          {demo
            ? "Data demo ditampilkan karena backend tidak terjangkau."
            : "Gagal memuat fasilitas: " + error}
        </Notice>
      )}

      <section className="panel">
        <div className="border-b border-line p-4 sm:px-6">
          <label className="sr-only" htmlFor="facility-search">
            Cari fasilitas
          </label>
          <input
            id="facility-search"
            type="search"
            className="field field-muted max-w-sm"
            placeholder="Cari fasilitas..."
            value={search}
            onChange={handleSearch}
          />
        </div>

        {loading && totalItems === 0 ? (
          <LoadingRow label="Memuat fasilitas..." />
        ) : visible.length === 0 ? (
          <EmptyState
            title="Belum ada fasilitas"
            description="Tambahkan fasilitas yang bisa dipinjam bersama ruangan."
          />
        ) : (
          <>
            <div className="divide-y divide-line md:hidden">
              {visible.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-xs font-bold text-brand"
                    >
                      📦
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{item.name}</p>
                      <p className="text-xs text-muted">{item.quantity} unit</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama fasilitas</th>
                    <th>Jumlah</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold text-ink">{item.name}</td>
                      <td>{item.quantity} unit</td>
                      <td>
                        <span
                          className={
                            "badge " + (item.quantity > 0 ? "badge-success" : "badge-danger")
                          }
                        >
                          {item.quantity > 0 ? "Tersedia" : "Habis"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted">Halaman </p>
                <select
                  className="select-field w-auto mr-2"
                  value={paging.page}
                  onChange={(event) => setPaging({ ...paging, page: Number(event.target.value) })}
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
                  onChange={(event) => {
                    const newRows = Number(event.target.value);
                    setPaging({ page: 1, rowsPerPage: newRows });
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>
          </>
        )}

        {totalItems === 0 ? (
          <EmptyState
            title="Belum ada fasilitas"
            description="Tambahkan fasilitas yang bisa dipinjam bersama ruangan."
          />
        ) : null}
      </section>
    </MainLayout>
  );
}