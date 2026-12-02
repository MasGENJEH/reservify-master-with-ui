import React, { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import Modal from "../components/Modal";
import { EmptyState, LoadingRow, Notice } from "../components/Feedback";
import useResource from "../hooks/useResource";
import { useSession } from "../context/SessionContext";
import { dataSource } from "../services/datasource";
import { employees as demoEmployees, facilities as demoFacilities } from "../data/mockData";
import { initials, roleLabel } from "../utils/format";

const EMPTY_FORM = {
  name: "",
  username: "",
  password: "",
  role: "employee",
  division: "",
  position: "",
  contact: ""
};

function RoleBadge({ role }) {
  const value = (role || "").toLowerCase();
  const cls =
    value === "admin"
      ? "badge badge-primary"
      : value === "ga"
        ? "badge badge-neutral"
        : "badge badge-success";
  return <span className={cls}>{roleLabel(role)}</span>;
}

export default function Employees() {
  const session = useSession();
  const isAdmin = (session?.role || "admin") === "admin";

  const [activeTab, setActiveTab] = useState("employees");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");

  const [paging, setPaging] = useState({ page: 1, rowsPerPage: 10 });

  const employeesResource = useResource(
    () => dataSource.employees({ page, rowsPerPage }),
    { items: demoEmployees },
    [page, rowsPerPage]
  );
  const facilitiesResource = useResource(
    () => dataSource.facilities(),
    { items: demoFacilities },
    []
  );

  const [createdEmployees, setCreatedEmployees] = useState([]);

  const employees = [...createdEmployees, ...(employeesResource.data?.items ?? demoEmployees)];
  const facilities = facilitiesResource.data?.items ?? demoFacilities;

  const demo = employeesResource.demo || facilitiesResource.demo;
  const error = employeesResource.error || facilitiesResource.error;
  const loading = employeesResource.loading || facilitiesResource.loading;

  const reload = () => {
    employeesResource.reload();
    facilitiesResource.reload();
  };

  const visibleEmployees = employees.filter((employee) => {
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return (
      employee.name?.toLowerCase().includes(query) ||
      employee.username?.toLowerCase().includes(query) ||
      employee.division?.toLowerCase().includes(query)
    );
  });

  const totalEmployees = employees.length;
  const totalPages = Math.max(1, Math.ceil(totalEmployees / paging.rowsPerPage));

  const visibleItems = totalEmployees === 0
    ? []
    : employees.slice((paging.page - 1) * paging.rowsPerPage, paging.page * paging.rowsPerPage);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const created = await dataSource.createEmployee(form);
      const name = created.name || form.name;
      setCreatedEmployees((prev) => [{ ...form, ...created, name }, ...prev]);
      setFormOpen(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err.message || "Gagal menambah pegawai.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout
      title="Manajemen"
      subtitle={totalEmployees + " pegawai terdaftar"}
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
            Tambah pegawai
          </button>
        ) : null
      }
    >
      {(demo || error) && (
        <Notice tone={demo ? "warning" : "danger"} onRetry={reload}>
          {demo
            ? "Data demo ditampilkan karena backend tidak terjangkau."
            : "Gagal memuat data: " + error}
        </Notice>
      )}

      <div className="mb-6 flex gap-7 border-b border-line">
        <button
          type="button"
          className={activeTab === "employees" ? "tab tab-active" : "tab"}
          onClick={() => setActiveTab("employees")}
        >
          Pegawai
        </button>
        <button
          type="button"
          className={activeTab === "facilities" ? "tab tab-active" : "tab"}
          onClick={() => setActiveTab("facilities")}
        >
          Fasilitas
        </button>
      </div>

      {activeTab === "employees" && (
        <section className="panel">
          <div className="border-b border-line p-4 sm:px-6">
            <label className="sr-only" htmlFor="employee-search">
              Cari pegawai
            </label>
            <input
              id="employee-search"
              type="search"
              className="field field-muted max-w-sm"
              placeholder="Cari nama, username, atau divisi..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {loading && totalEmployees === 0 ? (
            <LoadingRow label="Memuat pegawai..." />
          ) : visibleEmployees.length === 0 ? (
            <EmptyState title="Tidak ada pegawai" description="Ubah kata kunci pencarian." />
          ) : (
            <>
              <div className="divide-y divide-line md:hidden">
                {visibleEmployees.map((employee) => (
                  <div key={employee.id || employee.username} className="p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-xs font-bold text-brand">
                        {initials(employee.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">{employee.name}</p>
                        <p className="text-xs text-muted">@{employee.username}</p>
                        <p className="mt-1 text-xs text-muted">
                          {employee.division || "-"} &bull; {employee.position || "-"}
                        </p>
                        {employee.contact && (
                          <p className="text-xs text-muted">{employee.contact}</p>
                        )}
                      </div>
                      <RoleBadge role={employee.role} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Divisi</th>
                      <th>Jabatan</th>
                      <th>Kontak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleEmployees.map((employee) => (
                      <tr key={employee.id || employee.username}>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-[11px] font-bold text-brand">
                              {initials(employee.name)}
                            </span>
                            <span className="text-sm font-semibold text-ink">{employee.name}</span>
                          </div>
                        </td>
                        <td>{employee.username}</td>
                        <td>
                          <RoleBadge role={employee.role} />
                        </td>
                        <td>{employee.division || "-"}</td>
                        <td>{employee.position || "-"}</td>
                        <td>{employee.contact || "-"}</td>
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

          {activeTab === "facilities" && (
            <section className="panel">
              {facilities.length === 0 ? (
                <EmptyState
                  title="Belum ada fasilitas"
                  description="Tambahkan fasilitas melalui menu Fasilitas."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Nama fasilitas</th>
                        <th>Jumlah</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {facilities.map((facility) => (
                        <tr key={facility.id}>
                          <td className="font-semibold text-ink">{facility.name}</td>
                          <td>{facility.quantity} unit</td>
                          <td>
                            <span
                              className={
                                "badge " + (facility.quantity > 0 ? "badge-success" : "badge-danger")
                              }
                            >
                              {facility.quantity > 0 ? "Tersedia" : "Habis"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </section>
      )}

      <Modal
        open={formOpen}
        title="Tambah pegawai"
        subtitle="Akun pegawai untuk login dan booking ruangan"
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)}>
              Batal
            </button>
            <button
              type="submit"
              form="employee-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Menyimpan..." : "Simpan pegawai"}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-xs mb-1.5" htmlFor="employee-name">
                Nama lengkap
              </label>
              <input
                id="employee-name"
                name="name"
                className="field"
                value={form.name}
                onChange={handleChange}
                required
                minLength={3}
              />
            </div>
            <div>
              <label className="label-xs mb-1.5" htmlFor="employee-username">
                Username
              </label>
              <input
                id="employee-username"
                name="username"
                className="field"
                value={form.username}
                onChange={handleChange}
                required
                minLength={3}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-xs mb-1.5" htmlFor="employee-password">
                Password
              </label>
              <input
                id="employee-password"
                name="password"
                type="password"
                className="field"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="label-xs mb-1.5" htmlFor="employee-role">
                Role
              </label>
              <select
                id="employee-role"
                name="role"
                className="select-field"
                value={form.role}
                onChange={handleChange}
              >
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
                <option value="ga">GA</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-xs mb-1.5" htmlFor="employee-division">
                Divisi
              </label>
              <input
                id="employee-division"
                name="division"
                className="field"
                value={form.division}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="label-xs mb-1.5" htmlFor="employee-position">
                Jabatan
              </label>
              <input
                id="employee-position"
                name="position"
                className="field"
                value={form.position}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="label-xs mb-1.5" htmlFor="employee-contact">
              Kontak
            </label>
            <input
              id="employee-contact"
              name="contact"
              className="field"
              value={form.contact}
              onChange={handleChange}
              placeholder="08xx-xxxx-xxxx"
            />
          </div>

          {formError && <p className="text-xs text-danger">{formError}</p>}
        </form>
      </Modal>
    </MainLayout>
  );
}