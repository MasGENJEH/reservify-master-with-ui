import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import Modal from '../components/Modal';
import { EmptyState, LoadingRow, Notice } from '../components/Feedback';
import useResource from '../hooks/useResource';
import { useSession } from '../context/SessionContext';
import { dataSource } from '../services/datasource';
import { facilities as demoFacilities } from '../data/mockData';

const EMPTY_FORM = { name: '', quantity: 1 };

export default function Facilities() {
  const session = useSession();
  const isAdmin = (session?.role || 'admin') === 'admin';

  const { data, loading, error, demo, reload } = useResource(
    () => dataSource.facilities(),
    { items: demoFacilities },
    []
  );

  const [createdFacilities, setCreatedFacilities] = useState([]);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const items = [...createdFacilities, ...(data?.items ?? demoFacilities)];
  const visible = items.filter((item) =>
    item.name?.toLowerCase().includes(search.trim().toLowerCase())
  );
  const totalUnits = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const created = await dataSource.createFacility(form);
      setCreatedFacilities((prev) => [created, ...prev]);
      setFormOpen(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err.message || 'Gagal menambah fasilitas.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout
      title="Fasilitas"
      subtitle={items.length + ' jenis fasilitas, ' + totalUnits + ' unit tersedia'}
      session={session}
      actions={
        isAdmin ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError('');
              setFormOpen(true);
            }}
          >
            Tambah fasilitas
          </button>
        ) : null
      }
    >
      {(demo || error) && (
        <Notice tone={demo ? 'warning' : 'danger'} onRetry={reload}>
          {demo
            ? 'Data demo ditampilkan karena backend tidak terjangkau.'
            : 'Gagal memuat fasilitas: ' + error}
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
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading && items.length === 0 ? (
          <LoadingRow label="Memuat fasilitas..." />
        ) : visible.length === 0 ? (
          <EmptyState
            title="Belum ada fasilitas"
            description="Tambahkan fasilitas yang bisa dipinjam bersama ruangan."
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
                {visible.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold text-ink">{item.name}</td>
                    <td>{item.quantity} unit</td>
                    <td>
                      <span className={'badge ' + (item.quantity > 0 ? 'badge-success' : 'badge-danger')}>
                        {item.quantity > 0 ? 'Tersedia' : 'Habis'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        title="Tambah fasilitas"
        subtitle="Fasilitas bisa dipilih saat membuat booking"
        onClose={() => setFormOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFormOpen(false)}>
              Batal
            </button>
            <button
              type="submit"
              form="facility-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Menyimpan...' : 'Simpan fasilitas'}
            </button>
          </>
        }
      >
        <form id="facility-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-xs mb-1.5" htmlFor="facility-name">
              Nama fasilitas
            </label>
            <input
              id="facility-name"
              className="field"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
              minLength={3}
            />
          </div>

          <div>
            <label className="label-xs mb-1.5" htmlFor="facility-quantity">
              Jumlah
            </label>
            <input
              id="facility-quantity"
              type="number"
              min={1}
              className="field"
              value={form.quantity}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))
              }
              required
            />
          </div>

          {formError && <p className="text-xs text-danger">{formError}</p>}
        </form>
      </Modal>
    </MainLayout>
  );
}
