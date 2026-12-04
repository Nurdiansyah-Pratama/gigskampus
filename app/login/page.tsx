import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-[100dvh] flex-col bg-[#f8faff] text-slate-900">
      <header className="relative z-10 shrink-0 bg-[#101114] text-white">
        <div className="mx-auto flex h-[68px] w-[min(1160px,calc(100%-40px))] items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-[min(1160px,calc(100%-40px))] flex-1 items-center justify-center py-8">
        <AuthForm />
      </section>
    </main>
  );
}
