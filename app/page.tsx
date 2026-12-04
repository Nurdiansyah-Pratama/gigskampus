import Link from "next/link";
import { GraduationCap, Laptop, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { BrandLogo } from "@/components/BrandLogo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <main className="flex min-h-[100dvh] flex-col bg-[#f8faff] text-slate-900">
      <header className="relative z-10 shrink-0 bg-[#101114] text-white">
        <div className="mx-auto flex h-[68px] w-[min(1160px,calc(100%-40px))] items-center justify-between">
          <BrandLogo href="#beranda" />
          <Link
            href={user ? "/dashboard" : "/login"}
            className="rounded-xl bg-[#2862dc] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-950/30 transition hover:-translate-y-0.5 hover:bg-[#1e53c5] focus:outline-none focus:ring-4 focus:ring-blue-300/30"
          >
            {user ? "Dashboard" : "Login"}
          </Link>
        </div>
      </header>

      <section id="beranda" className="mx-auto flex w-[min(1160px,calc(100%-40px))] flex-1 items-center py-4 sm:py-5">
        <div className="hero-panel relative flex min-h-[calc(100dvh-100px)] w-full items-center overflow-hidden rounded-[28px] px-7 py-8 sm:min-h-[calc(100dvh-108px)] sm:px-10 sm:py-10 lg:h-[calc(100dvh-108px)] lg:max-h-[640px] lg:min-h-[430px] lg:px-12">
          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />
          <div className="relative z-10 w-full max-w-[650px]">
            <span className="inline-flex items-center gap-2 text-[10px] font-black tracking-[.12em] text-[#245bd6] sm:text-xs">
              MARKETPLACE JASA MAHASISWA
            </span>
            <h1 className="mt-6 max-w-[630px] text-[clamp(2.5rem,5.4vw,4.9rem)] font-black leading-[1.02] tracking-[-.065em] text-[#182b5b]">
              Skill Kamu,<br />
              <span className="text-[#ff922e]">Peluang</span> Tanpa Batas.
            </h1>
            <p className="mt-5 max-w-[520px] text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Temukan atau tawarkan jasa di lingkungan kampus dengan mudah, aman, dan terpercaya.
            </p>
          </div>

          <div className="hero-art absolute right-[5%] top-1/2 hidden h-[390px] w-[390px] -translate-y-1/2 items-center justify-center lg:flex" aria-hidden="true">
            <div className="art-halo" />
            <div className="cap-illustration"><GraduationCap size={112} strokeWidth={1.6} /></div>
            <div className="laptop-illustration"><Laptop size={58} strokeWidth={1.5} /></div>
            <div className="sparkle-illustration"><Sparkles size={58} strokeWidth={1.7} /></div>
          </div>
        </div>
      </section>
    </main>
  );
}
