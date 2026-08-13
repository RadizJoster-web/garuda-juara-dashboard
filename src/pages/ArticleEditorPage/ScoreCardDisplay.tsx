import type { ScoreData } from "@/lib/types/article";
import { Trophy } from "lucide-react";

const SPORT_LABELS: Record<ScoreData["sport"], string> = {
  football: "Sepak Bola",
  basketball: "Bola Basket",
  badminton: "Bulutangkis",
  volleyball: "Voli",
  motorsport: "Motorsport",
  other: "Lainnya",
};

interface ScoreCardDisplayProps {
  data: ScoreData;
  className?: string;
}

/**
 * Read-only visual for a match score block. Used by:
 * - ScoreCardNodeView (inside the Tiptap editor)
 * - ScoreBuilderModal (live preview before insert)
 * - ArticlePreview (rendered article)
 */
export function ScoreCardDisplay({ data, className = "" }: ScoreCardDisplayProps) {
  const hasScorers = data.sport === "football" && (data.homeScorers.length > 0 || data.awayScorers.length > 0);

  return (
    <div
      className={`not-prose rounded-2xl border border-[var(--border-app)] bg-[var(--bg-surface)] p-5 sm:p-6 ${className}`}
      contentEditable={false}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)]/10 px-2.5 py-1 text-xs font-medium text-[var(--primary)]">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          {SPORT_LABELS[data.sport]}
        </span>
        {data.matchLabel && (
          <span className="truncate text-xs text-[var(--text-muted)]">{data.matchLabel}</span>
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
        <div className="text-center sm:text-right">
          <p className="truncate text-sm font-semibold text-[var(--text-main)] sm:text-base">
            {data.homeTeam || "Tim Kandang"}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-elevated)] px-4 py-2 font-mono text-xl font-bold text-[var(--text-main)] sm:text-2xl">
          <span>{data.homeScore}</span>
          <span className="text-[var(--text-muted)]">-</span>
          <span>{data.awayScore}</span>
        </div>
        <div className="text-center sm:text-left">
          <p className="truncate text-sm font-semibold text-[var(--text-main)] sm:text-base">
            {data.awayTeam || "Tim Tandang"}
          </p>
        </div>
      </div>

      {hasScorers && (
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[var(--border-app)] pt-4 text-xs text-[var(--text-muted)]">
          <ul className="space-y-1 text-right">
            {data.homeScorers.map((s) => (
              <li key={s.id}>
                {s.player || "Pencetak gol"} {s.minute != null ? `${s.minute}'` : ""}
              </li>
            ))}
          </ul>
          <ul className="space-y-1 text-left">
            {data.awayScorers.map((s) => (
              <li key={s.id}>
                {s.player || "Pencetak gol"} {s.minute != null ? `${s.minute}'` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
