# Reservify Frontend

Implementasi React.js dari desain `reservify-ui-design.figcraft`
(mengikuti design system pada `DESIGN-HANDOFF.md`).

UI memakai **Tailwind CSS v4** (lewat plugin `@tailwindcss/vite`). Token warna,
tipografi, dan komponen bersama (`.btn`, `.card`, `.badge`, `.field`, tabel)
didefinisikan di `src/styles/index.css`; sisanya utility Tailwind langsung di
komponen.

## Menjalankan

```bash
cd reservify-frontend
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Menghubungkan ke backend Go

1. Jalankan backend dari root repo:

   ```bash
   go run .
   ```

2. Salin `.env.example` menjadi `.env`, sesuaikan port dengan `API_PORT`
   di `.env` backend:

   ```bash
   VITE_API_BASE_URL=http://localhost:8080/api/v1
   ```

3. Login memakai akun pada tabel `employees`.

Tanpa backend, gunakan tombol **Masuk dengan data demo** di halaman login.
Semua halaman otomatis memakai data contoh bila API tidak terjangkau
(ada banner peringatan di atas konten).

## Halaman

| Route | Desain | Isi |
| --- | --- | --- |
| `/login` | 01 Login | Form login + masuk mode demo |
| `/dashboard` | 02 Dashboard | 4 statistik, jadwal hari ini, aksi cepat |
| `/rooms` | 03 Room List | Filter status & tipe, pencarian, tambah ruangan, detail |
| `/booking` | 04 Booking Flow | Wizard 4 langkah + deteksi bentrok jadwal |
| `/transactions` | 05 Transactions | Filter tanggal/status, tabel, paginasi, ekspor CSV |
| `/employees` | 06 Management | Tab pegawai/fasilitas, tambah pegawai |
| `/facilities` | 06 Management | Daftar & tambah fasilitas |
| `/reports` | 07 Reports | Konfigurasi laporan + pratinjau + unduh CSV |

## Endpoint yang dipakai

| Fitur | Endpoint |
| --- | --- |
| Login | `POST /auth/login` |
| Ruangan | `GET /rooms`, `POST /rooms` |
| Pegawai | `GET /employees`, `POST /employees` |
| Fasilitas | `GET /facilities`, `POST /facilities` |
| Transaksi | `GET /transactions`, `POST /transactions` |
| Laporan | `GET /reports/download` |

Autentikasi memakai header `Authorization: Bearer <token>`; token disimpan di
`localStorage` dan role dibaca dari klaim JWT (`userId`, `role`).

## Struktur

```
src/
├─ components/   Logo, Sidebar, TopBar, StatCard, StatusBadge, RoomCard, Modal, Feedback
├─ context/      SessionContext (sesi login)
├─ data/         mockData.js (data demo)
├─ hooks/        useResource (fetch + fallback)
├─ layouts/      MainLayout (sidebar + topbar)
├─ pages/        7 layar + Facilities
├─ services/     api.js, auth.js, datasource.js
├─ styles/       index.css (Tailwind + design tokens)
└─ utils/        format.js (tanggal, status, kalender)
```

## Catatan UI

- Aksen teal `#0F766E` hanya dipakai di dua key moment: tombol **Masuk** dan
  **Unduh laporan**. Sisanya biru brand `#1E40AF` dengan status green/amber/red.
- Semua halaman responsif: sidebar menjadi drawer di layar kecil, tabel berubah
  menjadi daftar kartu, dan filter ruangan dilipat di mobile.
- Modal bisa ditutup dengan `Esc`, fokus terkunci di dalam dialog, dan kembali
  ke tombol pemicu setelah ditutup.

## Scripts

```bash
npm run dev      # server pengembangan
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
npm run lint     # oxlint
```
