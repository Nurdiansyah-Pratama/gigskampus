import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GigManager } from "@/components/GigManager";

export default async function DashboardGigsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const myGigs = await prisma.gig.findMany({
    where: { sellerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      _count: { select: { orders: true, reviews: true } }
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full bg-[#eff5ff] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#245bd6]">
          JASA SAYA
        </span>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-[#182b5b]">
          Kelola Jasa Mahasiswa
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau status publikasi, jumlah pesanan, ubah, nonaktifkan, atau arsipkan jasa Anda.
        </p>
      </div>

      <GigManager initialGigs={myGigs} />
    </div>
  );
}
