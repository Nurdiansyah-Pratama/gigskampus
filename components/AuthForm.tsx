"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";

export function AuthForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan. Silakan periksa input Anda.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi beberapa saat.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[460px] rounded-[24px] border border-slate-200/80 bg-white p-7 shadow-soft sm:p-9">
      <h1 className="text-2xl font-black tracking-tight text-[#182b5b]">
        Masuk ke GigsKampus
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Masuk untuk mengakses dashboard dan mengelola jasa mahasiswa.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Email Mahasiswa *
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@mhs.uinsgd.ac.id"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#2862dc] focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Password *
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 pr-11 text-sm text-slate-900 outline-none transition focus:border-[#2862dc] focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2862dc] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#1e53c5] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{loading ? "Memproses..." : "Masuk ke Dashboard"}</span>
          {!loading && <ArrowRight size={17} />}
        </button>
      </form>
    </div>
  );
}
