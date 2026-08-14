import { Node, mergeAttributes } from "@tiptap/core";

export interface ScoreboardOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    scoreboard: {
      setScoreboard: (options: {
        homeTeam: string;
        awayTeam: string;
        homeScore: string;
        awayScore: string;
        homeGoals?: string;
        awayGoals?: string;
      }) => ReturnType;
    };
  }
}

export const Scoreboard = Node.create<ScoreboardOptions>({
  name: "scoreboard",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      homeTeam: { default: "" },
      awayTeam: { default: "" },
      homeScore: { default: "0" },
      awayScore: { default: "0" },
      homeGoals: { default: "" },
      awayGoals: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="scoreboard"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    const { homeTeam, awayTeam, homeScore, awayScore, homeGoals, awayGoals } =
      HTMLAttributes;

    return [
      "div",
      mergeAttributes(
        {
          "data-type": "scoreboard",
          style:
            "background: var(--bg-elevated, #18181b); border: 1px solid var(--border-app, #27272a); border-radius: 16px; padding: 20px; margin: 24px 0; text-align: center; width: 100%; box-sizing: border-box;",
        },
        HTMLAttributes,
      ),
      [
        "div",
        {
          style:
            "display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 16px; width: 100%;",
        },
        [
          "div",
          {
            style:
              "font-weight: 800; font-size: 18px; color: var(--text-main, #ffffff); text-transform: uppercase; text-align: right;",
          },
          homeTeam,
        ],
        [
          "div",
          {
            style:
              "padding: 8px 20px; background: var(--primary, #2563eb); color: #ffffff; border-radius: 12px; font-weight: 900; font-size: 22px; white-space: nowrap;",
          },
          `${homeScore} - ${awayScore}`,
        ],
        [
          "div",
          {
            style:
              "font-weight: 800; font-size: 18px; color: var(--text-main, #ffffff); text-transform: uppercase; text-align: left;",
          },
          awayTeam,
        ],
      ],
      homeGoals || awayGoals
        ? [
            "div",
            {
              style:
                "display: flex; justify-content: space-between; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border-app, #27272a); font-size: 12px; color: var(--text-muted, #a1a1aa);",
            },
            ["div", { style: "text-align: left;" }, homeGoals],
            ["div", { style: "text-align: right;" }, awayGoals],
          ]
        : "",
    ];
  },

  addCommands() {
    return {
      setScoreboard:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
    };
  },
});
