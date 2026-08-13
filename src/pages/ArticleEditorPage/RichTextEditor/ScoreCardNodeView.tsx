import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { X } from "lucide-react";
import type { ScoreData } from "@/lib/types/article";
import { ScoreCardDisplay } from "@/components/editor/ScoreCardDisplay";

export function ScoreCardNodeView({ node, deleteNode }: NodeViewProps) {
  const data = node.attrs.data as ScoreData;

  return (
    <NodeViewWrapper className="group relative my-4">
      <ScoreCardDisplay data={data} />
      <button
        type="button"
        onClick={deleteNode}
        aria-label="Hapus skor pertandingan"
        title="Hapus skor pertandingan"
        className="absolute -right-2 -top-2 hidden h-7 w-7 items-center justify-center rounded-full border border-[var(--border-app)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-sm transition hover:text-red-500 group-hover:flex focus:flex focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </NodeViewWrapper>
  );
}
