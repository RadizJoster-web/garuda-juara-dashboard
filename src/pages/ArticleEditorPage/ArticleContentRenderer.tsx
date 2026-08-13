"use client";

import { Fragment, useMemo } from "react";
import type { ScoreData } from "@/lib/types/article";
import { ScoreCardDisplay } from "@/components/editor/ScoreCardDisplay";

interface ArticleContentRendererProps {
  html: string;
  className?: string;
}

type Segment = { type: "html"; content: string } | { type: "score"; data: ScoreData };

/**
 * The editor serializes score blocks as <div data-type="score-card"
 * data-score="{...json...}">. Regular prose HTML renders via
 * dangerouslySetInnerHTML; score blocks are split out and rendered as real
 * React components so they stay interactive/consistent with the editor and
 * the ScoreBuilder preview.
 */
function splitContent(html: string): Segment[] {
  if (typeof window === "undefined" || !html) {
    return html ? [{ type: "html", content: html }] : [];
  }
  const container = document.createElement("div");
  container.innerHTML = html;
  const segments: Segment[] = [];
  let buffer = "";

  container.childNodes.forEach((node) => {
    if (node instanceof HTMLElement && node.dataset.type === "score-card") {
      if (buffer) {
        segments.push({ type: "html", content: buffer });
        buffer = "";
      }
      const raw = node.getAttribute("data-score");
      try {
        const data = raw ? (JSON.parse(raw) as ScoreData) : null;
        if (data) segments.push({ type: "score", data });
      } catch {
        // malformed block — skip rather than break the whole article
      }
    } else {
      buffer += node instanceof HTMLElement ? node.outerHTML : node.textContent ?? "";
    }
  });

  if (buffer) segments.push({ type: "html", content: buffer });
  return segments;
}

export function ArticleContentRenderer({ html, className = "" }: ArticleContentRendererProps) {
  const segments = useMemo(() => splitContent(html), [html]);

  if (segments.length === 0) {
    return (
      <div className={className}>
        <p>
          <em>Belum ada isi artikel.</em>
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {segments.map((segment, i) => (
        <Fragment key={i}>
          {segment.type === "html" ? (
            <div dangerouslySetInnerHTML={{ __html: segment.content }} />
          ) : (
            <ScoreCardDisplay data={segment.data} />
          )}
        </Fragment>
      ))}
    </div>
  );
}
