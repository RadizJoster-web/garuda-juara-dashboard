"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { authService } from "@/services/auth.service";
import { showToast } from "@/components/ui/Toast";
import { Lock, Mail, Loader2, AlertCircle, ShieldAlert } from "lucide-react";

export default function LoginFormSection() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [suspendInfo, setSuspendInfo] = useState<{
    reason?: string;
    until?: string;
  } | null>(null);

  const { refetchUser } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuspendInfo(null);
    setIsSubmitting(true);

    try {
      const res = await authService.login({ email, password });

      if (res.success) {
        await refetchUser();
        showToast.success(
          "Login Berhasil!",
          "Selamat datang kembali di Dashboard Garuda Juara.",
        );
        router.push("/");
      } else {
        if (res.error?.code === "ACCOUNT_SUSPENDED") {
          const reason = res.error.details?.reason || "Pelanggaran aturan";
          const until = res.error.details?.suspendedUntil
            ? new Date(res.error.details.suspendedUntil).toLocaleString("id-ID")
            : "Waktu tidak ditentukan";

          setSuspendInfo({ reason, until });
          showToast.suspend(
            "Akun Ditangguhkan",
            `Alasan: ${reason}. Berakhir pada ${until}`,
          );
        } else {
          setErrorMessage(
            res.message || "Periksa kembali email dan password Anda.",
          );
          showToast.error(
            "Login Gagal",
            res.message || "Kredensial tidak valid",
          );
        }
      }
    } catch (err: any) {
      const msg = err.message || "Gagal terhubung ke server.";
      setErrorMessage(msg);
      showToast.error("Kesalahan Koneksi", msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl bg-[var(--color-surface-dark)] border border-[var(--color-border-dark)] shadow-2xl relative z-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] mb-4 font-bold text-2xl tracking-wider border border-[var(--color-primary)]/20">
          GJ
        </div>
        <h1 className="text-2xl font-bold font-display text-[var(--color-light)]">
          Garuda Juara
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Masuk ke Dashboard Pengelola Berita
        </p>
      </div>

      {errorMessage && !suspendInfo && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>{errorMessage}</div>
        </div>
      )}

      {suspendInfo && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <span className="font-semibold block mb-1">Akun Ditangguhkan</span>
            {suspendInfo.reason && (
              <p className="text-xs text-amber-300/80 mb-1">
                Alasan: {suspendInfo.reason}
              </p>
            )}
            {suspendInfo.until && (
              <p className="text-xs text-amber-300/80">
                Berakhir pada: {suspendInfo.until}
              </p>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-2">
            Alamat Email
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2   " />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full pl-11 pr-4 py-3 bg-[var(--color-dark)] border border-[var(--color-border-dark)] rounded-xl bg-[var(--color-dark)] text-sm placeholder-gray-500 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-2">
            Kata Sandi
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2   " />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-11 pr-4 py-3 bg-[var(--color-dark)] border border-[var(--color-border-dark)] rounded-xl text-sm placeholder-gray-500 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[var(--color-primary)]/25 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Memverifikasi...
            </>
          ) : (
            "Masuk ke Dashboard"
          )}
        </button>
      </form>
    </div>
  );
}
