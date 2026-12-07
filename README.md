# GigsKampus

**GigsKampus** adalah aplikasi web full-stack prototype marketplace jasa antar-mahasiswa (berbasis ekosistem simulasi **UIN Sunan Gunung Djati Bandung**) yang mempertemukan keterampilan mahasiswa dengan kebutuhan layanan di lingkungan kampus.

Dibangun menggunakan **Next.js 14 (App Router)**, **React 18**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, dan **SQLite**.

---

## Fitur Utama

### Halaman Publik
- **Beranda (`/`)**: Hero interaktif dengan kolom pencarian jasa, chip kategori populer dari database, ringkasan statistik live marketplace, daftar jasa mahasiswa terbaru (lengkap dengan rating dan badge verifikasi), serta panduan alur kerja.
- **Katalog Jasa (`/gigs`)**: Pencarian lintas judul, deskripsi, kategori, dan nama penyedia; filter kategori cepat, batas harga maksimum, serta pengurutan (`Terbaru`, `Termurah`, `Termahal`).
- **Detail Jasa (`/gigs/[id]`)**: Informasi layanan, harga, estimasi pengerjaan, kuota revisi, rating rata-rata, daftar ulasan mahasiswa, profil penyedia jasa, formulir pemesanan, dan tombol **Tanya Penjual**.
- **Login Simulasi (`/login`)**: Autentikasi dengan dukungan redirect aman (`?next=...`) serta kartu isi cepat untuk 3 akun demo simulasi. Pendaftaran publik dinonaktifkan (`/register` diarahkan ke `/login`, `POST /api/auth/register` mengembalikan `403`).
- **Halaman 404 & Error Boundary**: Halaman `not-found.tsx`, `error.tsx`, dan skeleton `dashboard/loading.tsx`.

### Dashboard Mahasiswa & Admin (`/dashboard`)
- **Ringkasan Dashboard (`/dashboard`)**: 4 kartu statistik (Pesanan Aktif, Jasa Saya, Notifikasi & Pesan belum dibaca, dan Pendapatan Simulasi dari pesanan selesai), daftar pesanan terbaru, jasa saya, aktivitas terbaru, banner pemeriksaan verifikasi untuk admin, dan ringkasan status mahasiswa.
- **Manajemen Jasa (`/dashboard/gigs`, `/dashboard/gigs/new`, `/dashboard/gigs/[id]/edit`)**:
  - Buat, ubah, cari, filter berdasarkan status (`PUBLISHED`, `DRAFT`, `INACTIVE`, `ARCHIVED`), dan unggah thumbnail (`JPG`/`PNG`/`WEBP`, maks. 2 MB).
  - Jasa tanpa riwayat pesanan dapat dihapus permanen; jasa yang sudah memiliki pesanan otomatis **diarsipkan** agar riwayat transaksi tetap terjaga dan dapat dipulihkan kembali ke Draft.
- **Manajemen Pesanan & Ulasan (`/dashboard/orders`, `/dashboard/orders/[id]`)**:
  - Tab **Sebagai Pembeli** dan **Sebagai Penjual** (otomatis memilih tab relevan), pencarian kode/judul pesanan, serta filter status dengan jumlah item.
  - Alur transaksi atomik lengkap: `WAITING_CONFIRMATION` → `ACCEPTED` → `IN_PROGRESS` → `WAITING_RESULT` ↔ `REVISION_REQUESTED` → `COMPLETED`, serta `REJECTED` dan `CANCELLED` (dengan pembaruan status pembayaran simulasi menjadi `SIMULATED_REFUNDED`).
  - Riwayat perubahan status lengkap beserta aktor, tautan hasil pekerjaan tervalidasi (`http://`/`https://`), serta ulasan rating 1–5 yang ditampilkan untuk pembeli maupun penjual.
- **Pesan Antar-Mahasiswa (`/dashboard/messages`)**:
  - Obrolan real-time polling antar pembeli dan penyedia jasa terkait jasa atau pesanan (memanfaatkan model `Conversation` & `Message`).
  - Indikator jumlah pesan belum dibaca pada sidebar, status terbaca otomatis saat thread dibuka, dan notifikasi pesan baru.
- **Pusat Notifikasi (`/dashboard/notifications`)**: Filter `Semua` / `Belum Dibaca`, tandai dibaca satuan atau semua sekaligus, navigasi langsung ke konteks terkait, dan hapus notifikasi.
- **Verifikasi Mahasiswa Simulasi (`/dashboard/verification`)**:
  - Mahasiswa dapat mengajukan atau mengirim ulang pengajuan verifikasi NIM/fakultas/prodi beserta keterangan KTM simulasi.
  - Akun dengan role `ADMIN` memiliki **Panel Pemeriksa Admin Simulasi** untuk menyetujui atau menolak pengajuan (wajib alasan penolakan minimal 5 karakter) beserta riwayat pemeriksaan terbaru.
- **Pengaturan Profil & Password (`/dashboard/profile`)**: Ubah profil mahasiswa, unggah/hapus foto avatar, dan ganti password dengan verifikasi password lama.

### Keamanan & Validasi
- Sesi autentikasi menggunakan cookie `HttpOnly` (`gigskampus_session`) bertanda tangan **HMAC-SHA256** (`lib/session.ts`) dengan verifikasi constant-time (`crypto.timingSafeEqual`).
- `middleware.ts` melindungi seluruh rute `/dashboard/:path*` dengan redirect login aman dan header anti-cache (`Cache-Control: no-store`).
- Validasi magic bytes pada unggahan gambar (`JPEG`, `PNG`, `WEBP`) serta proteksi header `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, dan CSP pada file unggahan.
- Sanitasi ketat untuk URL eksternal (`deliveryUrl`, `thumbnailUrl`), path upload lokal, dan parameter redirect `?next=` untuk mencegah XSS dan open redirect.

> **Catatan Simulasi:** Autentikasi domain kampus (`@mhs.uinsgd.ac.id` / `@student.gigskampus.test`), verifikasi mahasiswa, dan pembayaran (`SIMULASI_PEMBAYARAN_KAMPUS`) merupakan simulasi internal prototype dan bukan integrasi resmi dengan sistem UIN Sunan Gunung Djati Bandung, PTIPD, maupun payment gateway eksternal.

---

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js `14.2.35` (App Router), React `18.3`, TypeScript `5.7` |
| Styling & Ikon | Tailwind CSS `3.4`, Lucide React |
| Database & ORM | SQLite + Prisma `6.19` |
| Autentikasi | `bcryptjs` + HMAC-SHA256 Signed `HttpOnly` Cookie |
| Pengujian | Vitest `3.2` (unit tests) + Node.js E2E API & SSR test runner |

---

## Persyaratan

- **Node.js** 18.17+ (disarankan Node.js 20 atau 22/24)
- **npm**

---

## Instalasi & Menjalankan Project

1. **Salin konfigurasi environment:**

   ```bash
   cp .env.example .env
   ```

   Atau di Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Isi `.env`:
   ```env
   DATABASE_URL="file:./dev.db"
   AUTH_SECRET="ganti-dengan-secret-acak-minimal-32-karakter"
   ```

2. **Install dependensi:**

   ```bash
   npm install
   ```

3. **Generate Prisma Client, jalankan migrasi, dan isi data awal (seed):**

   ```bash
   npm run db:setup
   ```

   *(Setara dengan `npx prisma generate`, `npx prisma migrate deploy`, dan `npm run db:seed`.)*

4. **Jalankan server pengembangan:**

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000) di browser.

5. **Build & jalankan mode produksi:**

   ```bash
   npm run build
   npm start
   ```

---

## Akun Demo Simulasi (Hasil Seed)

Semua akun demo menggunakan password: **`Demo123!`**

| Nama | Email | Role | Status Verifikasi |
| --- | --- | --- | --- |
| Rafi Pratama | `rafi@mhs.uinsgd.ac.id` | `STUDENT` | `UNVERIFIED` |
| Nadia Putri | `nadia@student.gigskampus.test` | `STUDENT` | `VERIFIED` |
| Admin Simulasi GigsKampus | `admin@student.gigskampus.test` | `ADMIN` | `VERIFIED` |

---

## Struktur Direktori

```text
gigskampus/
├── app/
│   ├── api/
│   │   ├── auth/                 # login, logout, me, password, register (403)
│   │   ├── categories/           # daftar kategori layanan
│   │   ├── conversations/        # daftar/buat chat & kirim/baca pesan ([id]/messages)
│   │   ├── gigs/                 # CRUD jasa & status publikasi ([id])
│   │   ├── notifications/        # daftar, tandai dibaca, hapus ([id])
│   │   ├── orders/               # buat pesanan, transisi status ([id]), ulasan ([id]/review)
│   │   ├── upload/               # unggah gambar dengan validasi magic bytes
│   │   ├── uploads/[folder]/[filename]/ # penyajian file lokal aman
│   │   └── verification/         # pengajuan mahasiswa & pemeriksaan admin ([id])
│   ├── dashboard/
│   │   ├── gigs/                 # daftar jasa, tambah (/new), edit (/[id]/edit)
│   │   ├── messages/             # obrolan antar-mahasiswa
│   │   ├── notifications/        # pusat notifikasi
│   │   ├── orders/               # daftar pesanan & detail pesanan (/[id])
│   │   ├── profile/              # pengaturan profil & ubah password
│   │   ├── verification/         # status verifikasi & panel admin
│   │   ├── layout.tsx            # layout sidebar + badge unread
│   │   ├── loading.tsx           # skeleton loading state
│   │   └── page.tsx              # ringkasan dashboard
│   ├── gigs/                     # katalog publik (/gigs) & detail jasa (/gigs/[id])
│   ├── login/                    # halaman login simulasi
│   ├── register/                 # redirect ke /login
│   ├── error.tsx                 # error boundary global
│   ├── not-found.tsx             # halaman 404 custom
│   ├── layout.tsx & page.tsx     # root layout & beranda
│   └── globals.css
├── components/                   # komponen UI & client interaktif
├── lib/
│   ├── activity.ts               # helper pencatatan ActivityLog & Notification
│   ├── auth.ts                   # helper getCurrentUser & SAFE_USER_SELECT
│   ├── constants.ts              # enum status, metadata badge, format Rupiah & tanggal
│   ├── prisma.ts                 # singleton PrismaClient
│   ├── session.ts                # HMAC-SHA256 session token & bcrypt helper
│   └── validation.ts             # validator input & sanitasi URL/redirect
├── prisma/
│   ├── migrations/               # migrasi SQLite Prisma
│   ├── schema.prisma             # 11 model database
│   └── seed.mjs                  # data awal kategori, akun, jasa, pesanan, ulasan & chat
├── tests/
│   ├── unit/                     # unit tests Vitest (validation, session, constants)
│   └── api-e2e.mjs               # pengujian E2E API & SSR pada database terisolasi
├── middleware.ts                 # proteksi rute /dashboard/*
├── next.config.mjs               # konfigurasi Next.js & security headers
└── vitest.config.ts              # konfigurasi Vitest
```

---

## Skema Database (`prisma/schema.prisma`)

Database SQLite terdiri dari 11 model:
- `User`, `Category`, `Gig`
- `Order`, `OrderStatusHistory`, `Review`
- `Conversation`, `Message`
- `Notification`, `ActivityLog`, `VerificationRequest`

---

## Pengujian & Pemeriksaan Kualitas

| Perintah | Deskripsi |
| --- | --- |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | Pemeriksaan linting ESLint (`next lint`) |
| `npm test` | Menjalankan seluruh unit test Vitest (`tests/unit/*.test.ts`) |
| `npm run build` | Build produksi Next.js |
| `npm run test:api` | Menjalankan 11 rangkaian uji E2E API & SSR terhadap database SQLite terisolasi (`prisma/test-e2e.db` yang otomatis dibersihkan selesai pengujian; pastikan sudah menjalankan `npm run build` sebelumnya) |

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:api
```
