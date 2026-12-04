import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    const deleted = await prisma.notification.deleteMany({
      where: { id: context.params.id, userId: user.id }
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "Notifikasi tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Notification DELETE error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus notifikasi." },
      { status: 500 }
    );
  }
}
