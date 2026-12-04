import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Pendaftaran akun publik dinonaktifkan. Akses akun dikelola melalui SSO kampus." },
    { status: 403 }
  );
}
