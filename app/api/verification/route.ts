import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNotification, recordActivity } from "@/lib/activity";
import { validateVerificationInput } from "@/lib/validation";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    const requests = await prisma.verificationRequest.findMany({
      where: { userId: user.id },
      orderBy: { submittedAt: "desc" }
    });

    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    console.error("Verification GET error:", error);
    return NextResponse.json(
      { error: "Gagal memuat pengajuan verifikasi." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Anda belum login." }, { status: 401 });
    }

    if (user.verificationStatus === "VERIFIED") {
      return NextResponse.json(
        { error: "Akun Anda sudah berstatus Terverifikasi (Simulasi)." },
        { status: 400 }
      );
    }

    if (user.verificationStatus === "PENDING") {
      return NextResponse.json(
        { error: "Pengajuan verifikasi Anda sedang menunggu pemeriksaan." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const validated = validateVerificationInput(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const { studentId, faculty, major, documentNote } = validated.data;

    const created = await prisma.$transaction(async (tx) => {
      const reqRecord = await tx.verificationRequest.create({
        data: {
          userId: user.id,
          studentId,
          faculty,
          major,
          documentNote,
          status: "PENDING"
        }
      });

      await tx.user.update({
        where: { id: user.id },
        data: {
          studentId,
          faculty,
          major,
          verificationStatus: "PENDING",
          verificationNote: null
        }
      });

      await createNotification(tx, {
        userId: user.id,
        title: "Pengajuan Verifikasi Dikirim",
        message: "Pengajuan verifikasi simulasi Anda sedang menunggu pemeriksaan admin simulasi.",
        type: "VERIFICATION_SUBMITTED",
        link: "/dashboard/verification"
      });

      await recordActivity(tx, {
        userId: user.id,
        type: "VERIFICATION_SUBMITTED",
        description: "Mengirim pengajuan verifikasi mahasiswa (simulasi).",
        link: "/dashboard/verification"
      });

      return reqRecord;
    });

    return NextResponse.json({ request: created }, { status: 201 });
  } catch (error) {
    console.error("Verification POST error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan verifikasi." },
      { status: 500 }
    );
  }
}
