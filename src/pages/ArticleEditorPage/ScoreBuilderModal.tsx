"use client";

import React, { useState } from "react";
import { X, Plus, Trash2, Trophy } from "lucide-react";

interface GoalDetail {
  player: string;
  minute: string;
}

interface ScoreBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertScore: (data: {
    homeTeam: string;
    awayTeam: string;
    homeScore: string;
    awayScore: string;
    homeGoals: string;
    awayGoals: string;
  }) => void;
}

export default function ScoreBuilderModal({
  isOpen,
  onClose,
  onInsertScore,
}: ScoreBuilderModalProps) {
  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [homeScore, setHomeScore] = useState("0");
  const [awayScore, setAwayScore] = useState("0");
  const [isFootball, setIsFootball] = useState(true);

  const [homeGoals, setHomeGoals] = useState<GoalDetail[]>([]);
  const [awayGoals, setAwayGoals] = useState<GoalDetail[]>([]);

  if (!isOpen) return null;

  const handleGenerate = () => {
    if (!homeTeam || !awayTeam) return;

    const formattedHomeGoals = homeGoals
      .map((g) => `⚽ ${g.player} ${g.minute ? `(${g.minute}')` : ""}`)
      .join("<br/>");

    const formattedAwayGoals = awayGoals
      .map((g) => `⚽ ${g.player} ${g.minute ? `(${g.minute}')` : ""}`)
      .join("<br/>");

    onInsertScore({
      homeTeam,
      awayTeam,
      homeScore,
      awayScore,
      homeGoals: formattedHomeGoals,
      awayGoals: formattedAwayGoals,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-lg p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-app)] shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-app)]">
          <div className="flex items-center gap-2 text-[var(--text-main)] font-bold text-sm">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Generate Papan Skor Pertandingan</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="football-mode"
              checked={isFootball}
              onChange={(e) => setIsFootball(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)] cursor-pointer"
            />
            <label
              htmlFor="football-mode"
              className="text-xs font-semibold text-[var(--text-main)] cursor-pointer"
            >
              Sertakan Detail Pencetak Gol & Menit (Sepak Bola)
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Tim Tuan Rumah */}
            <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] space-y-2">
              <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)]">
                Tim Tuan Rumah
              </label>
              <input
                type="text"
                placeholder="Nama Tim"
                value={homeTeam}
                onChange={(e) => setHomeTeam(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)]"
              />
              <input
                type="number"
                placeholder="Skor"
                value={homeScore}
                onChange={(e) => setHomeScore(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-app)] text-base font-bold text-center text-[var(--text-main)]"
              />

              {isFootball && (
                <div className="pt-2 border-t border-[var(--border-app)] space-y-2">
                  <div className="text-[10px] font-semibold text-[var(--text-muted)]">
                    Pencetak Gol
                  </div>
                  {homeGoals.map((g, idx) => (
                    <div key={idx} className="flex gap-1">
                      <input
                        type="text"
                        placeholder="Pemain"
                        value={g.player}
                        onChange={(e) => {
                          const copy = [...homeGoals];
                          copy[idx].player = e.target.value;
                          setHomeGoals(copy);
                        }}
                        className="w-full px-2 py-1 text-[10px] rounded bg-[var(--bg-surface)] border border-[var(--border-app)]"
                      />
                      <input
                        type="text"
                        placeholder="Menit"
                        value={g.minute}
                        onChange={(e) => {
                          const copy = [...homeGoals];
                          copy[idx].minute = e.target.value;
                          setHomeGoals(copy);
                        }}
                        className="w-12 px-2 py-1 text-[10px] rounded bg-[var(--bg-surface)] border border-[var(--border-app)] text-center"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setHomeGoals(homeGoals.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 p-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setHomeGoals([...homeGoals, { player: "", minute: "" }])
                    }
                    className="text-[10px] font-semibold text-[var(--primary)] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Tambah Gol
                  </button>
                </div>
              )}
            </div>

            {/* Tim Tamu */}
            <div className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-app)] space-y-2">
              <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)]">
                Tim Tamu
              </label>
              <input
                type="text"
                placeholder="Nama Tim"
                value={awayTeam}
                onChange={(e) => setAwayTeam(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-app)] text-xs text-[var(--text-main)]"
              />
              <input
                type="number"
                placeholder="Skor"
                value={awayScore}
                onChange={(e) => setAwayScore(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-app)] text-base font-bold text-center text-[var(--text-main)]"
              />

              {isFootball && (
                <div className="pt-2 border-t border-[var(--border-app)] space-y-2">
                  <div className="text-[10px] font-semibold text-[var(--text-muted)]">
                    Pencetak Gol
                  </div>
                  {awayGoals.map((g, idx) => (
                    <div key={idx} className="flex gap-1">
                      <input
                        type="text"
                        placeholder="Pemain"
                        value={g.player}
                        onChange={(e) => {
                          const copy = [...awayGoals];
                          copy[idx].player = e.target.value;
                          setAwayGoals(copy);
                        }}
                        className="w-full px-2 py-1 text-[10px] rounded bg-[var(--bg-surface)] border border-[var(--border-app)]"
                      />
                      <input
                        type="text"
                        placeholder="Menit"
                        value={g.minute}
                        onChange={(e) => {
                          const copy = [...awayGoals];
                          copy[idx].minute = e.target.value;
                          setAwayGoals(copy);
                        }}
                        className="w-12 px-2 py-1 text-[10px] rounded bg-[var(--bg-surface)] border border-[var(--border-app)] text-center"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAwayGoals(awayGoals.filter((_, i) => i !== idx))
                        }
                        className="text-red-500 p-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setAwayGoals([...awayGoals, { player: "", minute: "" }])
                    }
                    className="text-[10px] font-semibold text-[var(--primary)] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Tambah Gol
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold cursor-pointer"
          >
            Sisipkan ke Artikel
          </button>
        </div>
      </div>
    </div>
  );
}
