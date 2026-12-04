import { NextRequest, NextResponse } from "next/server";
import { getSessionCookieConfig, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.nextUrl.protocol === "https:";

  const response = NextResponse.json(
    { message: "Berhasil keluar dari sesi simulasi." },
    { status: 200 }
  );

  response.cookies.set({
    ...getSessionCookieConfig(isHttps),
    name: SESSION_COOKIE_NAME,
    value: "",
    maxAge: 0
  });

  return response;
}
