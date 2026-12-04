import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GigForm } from "@/components/GigForm";

export default async function EditGigPage({
  params
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [gig, categories] = await Promise.all([
    prisma.gig.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        sellerId: true,
        title: true,
        categoryId: true,
        description: true,
        additionalInfo: true,
        price: true,
        deliveryDays: true,
        revisions: true,
        thumbnailUrl: true,
        status: true
      }
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true }
    })
  ]);

  if (!gig || gig.sellerId !== user.id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full bg-[#eff5ff] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#245bd6]">
          EDIT JASA
        </span>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-[#182b5b]">
          Perbarui Informasi Jasa
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ubah detail, harga, thumbnail, atau status publikasi jasa Anda.
        </p>
      </div>

      <GigForm mode="edit" categories={categories} initialData={gig} />
    </div>
  );
}
