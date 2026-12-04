import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VerificationClient } from "@/components/VerificationClient";

export default async function DashboardVerificationPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [myRequests, pendingAdminRequests] = await Promise.all([
    prisma.verificationRequest.findMany({
      where: { userId: user.id },
      orderBy: { submittedAt: "desc" }
    }),
    user.role === "ADMIN"
      ? prisma.verificationRequest.findMany({
          where: { status: "PENDING" },
          orderBy: { submittedAt: "asc" },
          include: {
            user: { select: { id: true, name: true, email: true } }
          }
        })
      : Promise.resolve([])
  ]);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full bg-[#eff5ff] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#245bd6]">
          VERIFIKASI MAHASISWA
        </span>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-[#182b5b]">
          Status &amp; Pengajuan Verifikasi
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola status verifikasi internal akun mahasiswa Anda di GigsKampus.
        </p>
      </div>

      <VerificationClient
        user={user}
        myRequests={myRequests.map((r) => ({
          id: r.id,
          studentId: r.studentId,
          faculty: r.faculty,
          major: r.major,
          documentNote: r.documentNote,
          status: r.status,
          rejectionReason: r.rejectionReason,
          submittedAt: r.submittedAt.toISOString(),
          reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null
        }))}
        pendingAdminRequests={pendingAdminRequests.map((r) => ({
          id: r.id,
          studentId: r.studentId,
          faculty: r.faculty,
          major: r.major,
          documentNote: r.documentNote,
          status: r.status,
          rejectionReason: r.rejectionReason,
          submittedAt: r.submittedAt.toISOString(),
          reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
          user: r.user
        }))}
      />
    </div>
  );
}
