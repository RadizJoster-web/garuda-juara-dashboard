import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import type { ScoreData } from "@/lib/types/article";
import { ScoreCardNodeView } from "@/components/editor/RichTextEditor/ScoreCardNodeView";

export interface ScoreCardOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    scoreCard: {
      insertScoreCard: (data: ScoreData) => ReturnType;
    };
  }
}

/**
 * Embeds a `ScoreData` object as an atomic block node in the document.
 * Serializes to a <div data-type="score-card" data-score="...json..."> so
 * content survives save/reload without a custom backend schema.
 */
export const ScoreCardExtension = Node.create<ScoreCardOptions>({
  name: "scoreCard",
  group: "block",
  atom: true,
  draggable: true,

  addOptions() {
    return { HTMLAttributes: {} };
  },

  addAttributes() {
    return {
      data: {
        default: null,
        parseHTML: (element) => {
          const raw = element.getAttribute("data-score");
          try {
            return raw ? (JSON.parse(raw) as ScoreData) : null;
          } catch {
            return null;
          }
        },
        renderHTML: (attributes) => ({
          "data-score": JSON.stringify(attributes.data),
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="score-card"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { "data-type": "score-card" }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ScoreCardNodeView);
  },

  addCommands() {
    return {
      insertScoreCard:
        (data: ScoreData) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { data } }),
    };
  },
});
