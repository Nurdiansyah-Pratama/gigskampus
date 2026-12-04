import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNotification, recordActivity } from "@/lib/activity";

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat memeriksa pengajuan verifikasi." },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      decision?: string;
      rejectionReason?: string;
    } | null;

    const decision = body?.decision;
    const rejectionReason = body?.rejectionReason?.trim() ?? "";

    if (decision !== "VERIFIED" && decision !== "REJECTED") {
      return NextResponse.json({ error: "Keputusan tidak valid." }, { status: 400 });
    }

    if (decision === "REJECTED" && rejectionReason.length < 5) {
      return NextResponse.json(
        { error: "Alasan penolakan minimal 5 karakter." },
        { status: 400 }
      );
    }

    const target = await prisma.verificationRequest.findUnique({
      where: { id: context.params.id }
    });

    if (!target || target.status !== "PENDING") {
      return NextResponse.json(
        { error: "Pengajuan verifikasi tidak ditemukan atau sudah diproses." },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.verificationRequest.update({
        where: { id: target.id },
        data: {
          status: decision,
          rejectionReason: decision === "REJECTED" ? rejectionReason : null,
          reviewedById: user.id,
          reviewedAt: new Date()
        }
      });

      await tx.user.update({
        where: { id: target.userId },
        data: {
          verificationStatus: decision,
          verificationNote: decision === "REJECTED" ? rejectionReason : null
        }
      });

      await createNotification(tx, {
        userId: target.userId,
        title:
          decision === "VERIFIED"
            ? "Verifikasi Internal Disetujui"
            : "Pengajuan Verifikasi Ditolak",
        message:
          decision === "VERIFIED"
            ? "Akun Anda kini berstatus Terverifikasi melalui proses internal."
            : `Pengajuan verifikasi ditolak: ${rejectionReason}`,
        type: "VERIFICATION_REVIEWED",
        link: "/dashboard/verification"
      });

      await recordActivity(tx, {
        userId: target.userId,
        type: "VERIFICATION_REVIEWED",
        description:
          decision === "VERIFIED"
            ? "Pengajuan verifikasi internal disetujui."
            : `Pengajuan verifikasi ditolak: ${rejectionReason}`,
        link: "/dashboard/verification"
      });

      return saved;
    });

    return NextResponse.json({ request: updated }, { status: 200 });
  } catch (error) {
    console.error("Verification PATCH error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pengajuan verifikasi." },
      { status: 500 }
    );
  }
}
