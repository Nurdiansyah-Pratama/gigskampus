# GigsKampus

GigsKampus adalah marketplace jasa mahasiswa berbasis Next.js yang menghubungkan penyedia jasa dengan pembeli di lingkungan kampus.

## Teknologi

- Next.js 14 App Router
- React 18 dan TypeScript
- Tailwind CSS
- Prisma ORM 6
- SQLite
- bcryptjs untuk password
- Cookie session HttpOnly dengan penandatanganan HMAC-SHA256

## Fitur yang Tersedia

- Login dan logout dengan proteksi halaman dashboard
- Pengaturan profil dan penggantian password
- Pengelolaan jasa: tambah, edit, draft, publikasi, nonaktif, dan arsip
- Upload thumbnail/avatar ke penyimpanan server lokal
- Jelajah jasa terbagi menjadi jasa milik akun dan jasa mahasiswa lain
- Pencarian, filter, pengurutan, dan pagination katalog
- Pembuatan pesanan dengan snapshot judul, harga, revisi, dan estimasi pengerjaan
- Pembayaran dengan model dan provider abstraction
- Siklus pesanan untuk pembeli dan penjual
- Riwayat status, notifikasi, aktivitas, ulasan, dan verifikasi internal
- Konfirmasi dan penolakan pesanan, pengerjaan, pengiriman hasil, revisi, dan penyelesaian

## Persyaratan

- Node.js 18.17 atau lebih baru
- npm

## Instalasi

```powershell
npm install
```

Salin `.env.example` menjadi `.env`, lalu atur nilai yang diperlukan.

```text
DATABASE_URL="file:./dev.db"
AUTH_SECRET="secret-acak-minimal-32-karakter"
PAYMENT_GATEWAY_PROVIDER=""
PAYMENT_GATEWAY_SERVER_KEY=""
PAYMENT_WEBHOOK_SECRET=""
```

- `DATABASE_URL` menunjuk ke database SQLite.
- `AUTH_SECRET` digunakan untuk menandatangani session cookie. Wajib diubah di production.
- Variabel payment kosong berarti payment gateway belum dikonfigurasi.

## Database dan Migration

```powershell
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

Untuk development dengan migration baru:

```powershell
npx prisma migrate dev
```

Jangan menjalankan reset database untuk memperbaiki masalah migration pada database yang sudah memiliki data.

## Menjalankan Development

```powershell
npm run dev
```

Buka `http://localhost:3000`.

Pendaftaran publik saat ini tidak tersedia kembali. Gunakan akun yang sudah ada pada database atau tambahkan data melalui proses pengembangan yang aman.

## Build Production

```powershell
npm run build
npm start
```

## Struktur Utama

```text
app/
  api/                 Route API
  dashboard/           Halaman dashboard yang dilindungi session
  gigs/                Halaman katalog dan detail jasa
components/            Komponen client/server UI
lib/
  auth.ts              Session dan autentikasi
  activity.ts          Helper notifikasi dan aktivitas
  payment/provider.ts  Abstraksi payment provider
  validation.ts        Validasi server-side
prisma/
  schema.prisma        Model database
  migrations/          Migration Prisma
public/                 Aset statis
```

## Autentikasi

Session disimpan pada cookie HttpOnly bernama `gigskampus_session`. Nilai cookie ditandatangani dan diverifikasi dengan `AUTH_SECRET`. API yang sensitif menggunakan `getCurrentUser()` di server dan memeriksa kepemilikan pengguna sebelum mengakses atau mengubah data.

SSO kampus belum diintegrasikan dan tidak boleh dianggap sebagai verifikasi resmi kampus.

## Model Database Utama

- `User`: akun pengguna dan status verifikasi internal
- `Category`: kategori jasa
- `Gig`: jasa beserta status publikasi dan kepemilikan
- `Order`: pesanan beserta snapshot transaksi
- `Payment`: tagihan pembayaran dan referensi provider
- `OrderStatusHistory`: riwayat perubahan status pesanan
- `Review`: ulasan satu kali setelah pesanan selesai
- `Conversation` dan `Message`: percakapan
- `Notification`: notifikasi pengguna
- `ActivityLog`: aktivitas pengguna
- `VerificationRequest`: pengajuan verifikasi internal

Jasa yang sudah memiliki transaksi tidak dihapus permanen; API mengarsipkan jasa tersebut agar riwayat pesanan tetap aman.

## Alur Jasa dan Pesanan

1. Penyedia membuat dan mempublikasikan jasa.
2. Pembeli menemukan jasa milik pengguna lain.
3. Pembeli mengirim brief pesanan.
4. Sistem membuat pesanan beserta snapshot harga dan record pembayaran.
5. Pembayaran diproses oleh payment provider atau tetap menunggu integrasi.
6. Setelah pembayaran terverifikasi, penjual dapat menerima pesanan.
7. Penjual mengerjakan dan mengirim hasil.
8. Pembeli menyetujui hasil atau meminta revisi.
9. Pembeli menyelesaikan pesanan dan dapat memberi ulasan.

Nominal pesanan selalu dihitung ulang dari database gig pada saat server membuat pesanan. Nilai dari browser tidak digunakan untuk menentukan harga.

## Arsitektur Pembayaran

Model `Payment` memiliki referensi unik, nominal, metode, status, provider, transaksi provider, waktu pembayaran, dan waktu kedaluwarsa.

Status pembayaran terpisah dari status pengerjaan:

- `PENDING`
- `WAITING_FOR_PAYMENT`
- `PAID`
- `FAILED`
- `EXPIRED`
- `REFUNDED`

Metode yang didukung pada kontrak aplikasi:

- `VIRTUAL_ACCOUNT`
- `QRIS`
- `BANK_TRANSFER`

Jika kredensial gateway belum tersedia, aplikasi tidak membuat pembayaran nyata. Status hanya dapat berubah melalui respons webhook yang tervalidasi. Kontrak endpoint:

```text
POST /api/payments
POST /api/payments/webhook
```

Provider memvalidasi signature HMAC-SHA256 dari header `x-payment-signature`. Payload webhook harus berisi `paymentReference`, `amount`, `status`, dan opsional `providerTransactionId`. Nominal dan referensi divalidasi terhadap database, sedangkan event duplikat bersifat idempotent.

## Endpoint API Utama

```text
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
POST   /api/auth/password

GET    /api/categories

GET    /api/gigs
POST   /api/gigs
GET    /api/gigs/:id
PATCH  /api/gigs/:id
DELETE /api/gigs/:id

GET    /api/orders
POST   /api/orders
GET    /api/orders/:id
PATCH  /api/orders/:id
POST   /api/orders/:id/review

POST   /api/payments
POST   /api/payments/webhook

POST   /api/upload
GET    /api/uploads/:folder/:filename

GET    /api/notifications
PATCH  /api/notifications/:id

GET    /api/verification
POST   /api/verification
PATCH  /api/verification/:id
```

## Integrasi Eksternal yang Masih Diperlukan

- Payment gateway production/sandbox untuk membuat charge melalui API.
- Konfigurasi webhook provider dan secret validasi.
- SSO kampus beserta verifikasi identitas resmi.
- Penyimpanan file cloud jika diperlukan untuk production multi-instance.

## Perintah Verifikasi

```powershell
npx prisma validate
npx prisma generate
npx tsc --noEmit
npm run lint
npm run build
```

## Troubleshooting

- Jika Prisma tidak menemukan database: pastikan `DATABASE_URL` ada pada `.env`.
- Jika session hilang: pastikan `AUTH_SECRET` sama selama proses server berjalan.
- Jika migration belum diterapkan: jalankan `npx prisma migrate deploy`.
- Jika upload tidak terbaca: pastikan proses memiliki izin menulis folder `public/uploads`.
- Jika payment tidak berubah menjadi lunas: periksa kredensial gateway, signature webhook, referensi pembayaran, dan nominal webhook.
