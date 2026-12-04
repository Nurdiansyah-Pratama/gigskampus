# GigsKampus — Landing Page

Landing page GigsKampus menggunakan Next.js 14, React, TypeScript, Tailwind CSS, dan Lucide React.

## Persyaratan
- Node.js 18.17 atau lebih baru
- npm

## Menjalankan project

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Build produksi

```bash
npm run build
npm start
```

## Struktur

```text
gigskampus/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── next.config.mjs
```

## Fitur halaman beranda
- Header minimal dengan logo GigsKampus dan tombol Masuk
- Hero section mengikuti referensi visual yang diberikan
- Kolom pencarian jasa dan chip kategori
- Ilustrasi bertema mahasiswa
- Layout responsif untuk desktop, tablet, dan mobile
- Informasi login menjelaskan rencana integrasi SSO mahasiswa

## Catatan implementasi
Tombol Masuk saat ini menampilkan informasi bahwa autentikasi akan menggunakan SSO mahasiswa. Integrasi SSO belum dihubungkan karena memerlukan detail penyedia/endpoint SSO kampus dan konfigurasi backend. Tidak ada login Google. Pencarian dan kategori pada versi ini masih berupa interaksi antarmuka (frontend demo), belum mengambil data dari backend.
