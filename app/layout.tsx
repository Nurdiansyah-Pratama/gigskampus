import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GigsKampus",
  description:
    "Marketplace jasa antar-mahasiswa untuk mempertemukan keterampilan mahasiswa dengan kebutuhan jasa di lingkungan kampus."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
