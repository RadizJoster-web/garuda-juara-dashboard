"use client";

import React, { useState, useEffect } from "react";
import { UserItem, UserPayload } from "@/services/users.service";
import { Role } from "@/types/auth";
import { X, Loader2 } from "lucide-react";

interface UserModalProps {
  isOpen: boolean;
  user?: UserItem | null;
  onClose: () => void;
  onSubmit: (payload: UserPayload) => Promise<void>;
}

export default function UserModal({
  isOpen,
  user,
  onClose,
  onSubmit,
}: UserModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("ADMIN");
  const [isActive, setIsActive] = useState(true);
  const [suspendedUntil, setSuspendedUntil] = useState("");
  const [suspendReason, setSuspendReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name ?? "");
      setEmail(user.email ?? "");
      setPassword("");
      setRole(user.role ?? "ADMIN");
      setIsActive(Boolean(user.isActive ?? true));
      setSuspendedUntil(
        user.suspendedUntil ? user.suspendedUntil.split("T")[0] : "",
      );
      setSuspendReason(user.suspendReason ?? "");
    } else {
      setName("");
      setEmail("");
      setPassword("");
      setRole("ADMIN");
      setIsActive(true);
      setSuspendedUntil("");
      setSuspendReason("");
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name,
        email,
        password: password || undefined,
        role,
        isActive,
        suspendedUntil:
          !isActive && suspendedUntil ? suspendedUntil : undefined,
        suspendReason: !isActive && suspendReason ? suspendReason : undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-app)]">
          <h3 className="text-base font-bold font-display text-[var(--text-main)]">
            {user ? "Edit Pengguna" : "Tambah Pengguna Baru"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name ?? ""}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama pengguna..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Email
            </label>
            <input
              type="email"
              required
              value={email ?? ""}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@garudajuara.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Password {user && "(Kosongkan jika tidak diubah)"}
            </label>
            <input
              type="password"
              required={!user}
              value={password ?? ""}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase mb-2">
              Role Akses
            </label>
            <select
              value={role ?? "ADMIN"}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              <option value="ADMIN">ADMIN / PENULIS</option>
              <option value="SUPER_ADMIN">SUPER ADMIN</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-main)]">
                Status Akun Aktif
              </span>
              <input
                type="checkbox"
                checked={Boolean(isActive)}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
              />
            </div>

            {/* Opsi tambahan jika akun ditangguhkan / non-aktif */}
            {!isActive && (
              <div className="pt-2 border-t border-[var(--border-app)] space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase mb-1">
                    Ditangguhkan Sampai Tanggal
                  </label>
                  <input
                    type="date"
                    value={suspendedUntil}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setSuspendedUntil(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase mb-1">
                    Alasan Penangguhan
                  </label>
                  <input
                    type="text"
                    value={suspendReason}
                    onChange={(e) => setSuspendReason(e.target.value)}
                    placeholder="Contoh: Pelanggaran Kebijakan"
                    className="w-full px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-app)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-muted)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Simpan Pengguna</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
