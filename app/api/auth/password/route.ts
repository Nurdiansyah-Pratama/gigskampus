import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNotification, recordActivity } from "@/lib/activity";
import { validatePasswordChangeInput } from "@/lib/validation";

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const validated = validatePasswordChangeInput(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, passwordHash: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }

    const isValid = await verifyPassword(
      validated.data.currentPassword,
      dbUser.passwordHash
    );
    if (!isValid) {
      return NextResponse.json(
        { error: "Password lama tidak sesuai." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(validated.data.newPassword);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash }
      });

      await createNotification(tx, {
        userId: user.id,
        title: "Password Diperbarui",
        message: "Password akun GigsKampus Anda baru saja diubah.",
        type: "SECURITY",
        link: "/dashboard/profile"
      });

      await recordActivity(tx, {
        userId: user.id,
        type: "PASSWORD_CHANGED",
        description: "Mengubah password akun.",
        link: "/dashboard/profile"
      });
    });

    return NextResponse.json(
      { message: "Password berhasil diperbarui." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Password change error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah password." },
      { status: 500 }
    );
  }
}
