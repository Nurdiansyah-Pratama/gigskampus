import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GigForm } from "@/components/GigForm";

export default async function NewGigPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true }
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full bg-[#eff5ff] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#245bd6]">
          TAMBAH JASA
        </span>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-[#182b5b]">
          Buat Jasa Baru
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Lengkapi informasi jasa Anda untuk dipublikasikan atau disimpan sebagai draft.
        </p>
      </div>

      <GigForm mode="create" categories={categories} />
    </div>
  );
}
