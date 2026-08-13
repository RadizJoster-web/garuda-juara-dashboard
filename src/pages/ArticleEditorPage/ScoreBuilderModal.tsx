"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Trophy, X } from "lucide-react";
import type { ScoreData, Scorer, SportType } from "@/lib/types/article";
import { ScoreCardDisplay } from "@/components/editor/ScoreCardDisplay";

interface ScoreBuilderModalProps {
  onCancel: () => void;
  onSubmit: (data: ScoreData) => void;
  initialData?: ScoreData;
}

const SPORT_OPTIONS: { value: SportType; label: string }[] = [
  { value: "football", label: "Sepak Bola" },
  { value: "basketball", label: "Bola Basket" },
  { value: "badminton", label: "Bulutangkis" },
  { value: "volleyball", label: "Voli" },
  { value: "motorsport", label: "Motorsport" },
  { value: "other", label: "Lainnya" },
];

function emptyScorer(): Scorer {
  return { id: crypto.randomUUID(), player: "", minute: null };
}

function emptyScoreData(): ScoreData {
  return {
    sport: "football",
    homeTeam: "",
    awayTeam: "",
    homeScore: 0,
    awayScore: 0,
    homeScorers: [],
    awayScorers: [],
    matchLabel: "",
  };
}

export function ScoreBuilderModal({ onCancel, onSubmit, initialData }: ScoreBuilderModalProps) {
  const [data, setData] = useState<ScoreData>(initialData ?? emptyScoreData());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onCancel]);

  function update<K extends keyof ScoreData>(key: K, value: ScoreData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  function addScorer(side: "homeScorers" | "awayScorers") {
    setData((prev) => ({ ...prev, [side]: [...prev[side], emptyScorer()] }));
  }

  function updateScorer(side: "homeScorers" | "awayScorers", id: string, patch: Partial<Scorer>) {
    setData((prev) => ({
      ...prev,
      [side]: prev[side].map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }

  function removeScorer(side: "homeScorers" | "awayScorers", id: string) {
    setData((prev) => ({ ...prev, [side]: prev[side].filter((s) => s.id !== id) }));
  }

  function handleSubmit() {
    if (!data.homeTeam.trim() || !data.awayTeam.trim()) {
      setError("Nama kedua tim wajib diisi.");
      return;
    }
    onSubmit(data);
  }

  const isFootball = data.sport === "football";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-app)] px-6 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-main)]">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            Susun Skor Pertandingan
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div>
            <label htmlFor="sport-type" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              Jenis Olahraga
            </label>
            <select
              id="sport-type"
              value={data.sport}
              onChange={(e) => update("sport", e.target.value as SportType)}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
            >
              {SPORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="home-team" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                Tim Kandang
              </label>
              <input
                id="home-team"
                value={data.homeTeam}
                onChange={(e) => {
                  update("homeTeam", e.target.value);
                  setError(null);
                }}
                placeholder="Contoh: Persija Jakarta"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
              />
            </div>
            <div>
              <label htmlFor="away-team" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                Tim Tandang
              </label>
              <input
                id="away-team"
                value={data.awayTeam}
                onChange={(e) => {
                  update("awayTeam", e.target.value);
                  setError(null);
                }}
                placeholder="Contoh: Persib Bandung"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="home-score" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                Skor Kandang
              </label>
              <input
                id="home-score"
                type="number"
                min={0}
                value={data.homeScore}
                onChange={(e) => update("homeScore", Math.max(0, Number(e.target.value)))}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
              />
            </div>
            <div>
              <label htmlFor="away-score" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
                Skor Tandang
              </label>
              <input
                id="away-score"
                type="number"
                min={0}
                value={data.awayScore}
                onChange={(e) => update("awayScore", Math.max(0, Number(e.target.value)))}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
              />
            </div>
          </div>

          <div>
            <label htmlFor="match-label" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              Keterangan Laga (opsional)
            </label>
            <input
              id="match-label"
              value={data.matchLabel}
              onChange={(e) => update("matchLabel", e.target.value)}
              placeholder="Contoh: Leg 2 - Semifinal Piala Presiden 2026"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-sm rounded-xl px-3 py-2.5"
            />
          </div>

          {isFootball && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ScorerList
                title="Pencetak Gol — Kandang"
                scorers={data.homeScorers}
                onAdd={() => addScorer("homeScorers")}
                onUpdate={(id, patch) => updateScorer("homeScorers", id, patch)}
                onRemove={(id) => removeScorer("homeScorers", id)}
              />
              <ScorerList
                title="Pencetak Gol — Tandang"
                scorers={data.awayScorers}
                onAdd={() => addScorer("awayScorers")}
                onUpdate={(id, patch) => updateScorer("awayScorers", id, patch)}
                onRemove={(id) => removeScorer("awayScorers", id)}
              />
            </div>
          )}

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-muted)]">Pratinjau</p>
            <ScoreCardDisplay data={data} />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border-app)] px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[var(--border-app)] px-4 py-2 text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            Sisipkan Skor
          </button>
        </div>
      </div>
    </div>
  );
}

interface ScorerListProps {
  title: string;
  scorers: Scorer[];
  onAdd: () => void;
  onUpdate: (id: string, patch: Partial<Scorer>) => void;
  onRemove: (id: string) => void;
}

function ScorerList({ title, scorers, onAdd, onUpdate, onRemove }: ScorerListProps) {
  return (
    <div className="rounded-xl border border-[var(--border-app)] p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-medium text-[var(--text-muted)]">{title}</p>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Tambah ${title}`}
          title={`Tambah ${title}`}
          className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[var(--primary)] hover:bg-[var(--primary)]/10 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="space-y-2">
        {scorers.length === 0 && (
          <p className="text-xs text-[var(--text-muted)]">Belum ada pencetak gol ditambahkan.</p>
        )}
        {scorers.map((scorer) => (
          <div key={scorer.id} className="flex items-center gap-1.5">
            <input
              value={scorer.player}
              onChange={(e) => onUpdate(scorer.id, { player: e.target.value })}
              placeholder="Nama pemain"
              aria-label="Nama pemain"
              className="min-w-0 flex-1 bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-xs rounded-lg px-2 py-1.5"
            />
            <input
              type="number"
              min={0}
              max={130}
              value={scorer.minute ?? ""}
              onChange={(e) => onUpdate(scorer.id, { minute: e.target.value === "" ? null : Number(e.target.value) })}
              placeholder="'"
              aria-label="Menit gol"
              className="w-14 bg-[var(--bg-elevated)] border border-[var(--border-app)] text-[var(--text-main)] focus:outline-none focus:border-[var(--primary)] text-xs rounded-lg px-2 py-1.5"
            />
            <button
              type="button"
              onClick={() => onRemove(scorer.id)}
              aria-label="Hapus pencetak gol"
              title="Hapus pencetak gol"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
