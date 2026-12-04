import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/ProfileForm";

export default async function DashboardProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-[#182b5b]">Profil Mahasiswa</h1>
        <p className="mt-1 text-sm text-slate-600">
          Perbarui informasi mahasiswa untuk ditampilkan pada layanan jasa Anda.
        </p>
      </div>

      <ProfileForm user={user} />
    </div>
  );
}
