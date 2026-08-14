"use client";

import React, { useRef, useEffect } from "react";
import RichTextEditor from "./RichTextEditor";

interface DocumentCanvasProps {
  title: string;
  setTitle: (val: string) => void;
  shortDesc: string;
  setShortDesc: (val: string) => void;
  content: string;
  setContent: (val: string) => void;
}

export default function DocumentCanvas({
  title,
  setTitle,
  shortDesc,
  setShortDesc,
  content,
  setContent,
}: DocumentCanvasProps) {
  const titleRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow height untuk textarea judul
  useEffect(() => {
    if (titleRef.current) {
      titleRef.current.style.height = "0px";
      const scrollHeight = titleRef.current.scrollHeight;
      titleRef.current.style.height = `${scrollHeight}px`;
    }
  }, [title]);

  return (
    // Dibuat w-full penuh mengisi area kanvas kiri
    <div className="w-full space-y-6 px-4 md:px-8">
      {/* Input Judul Document Style */}
      <div className="w-full">
        <textarea
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ketik Judul Berita Utama..."
          rows={1}
          className="w-full bg-transparent text-3xl md:text-5xl font-extrabold text-[var(--text-main)] placeholder:text-[var(--text-muted)]/40 resize-none border-none outline-none focus:ring-0 p-0 leading-tight"
        />
      </div>

      {/* Input Deskripsi Singkat / Excerpt */}
      <div className="w-full">
        <textarea
          value={shortDesc}
          onChange={(e) => setShortDesc(e.target.value)}
          placeholder="Ringkasan singkat berita untuk Google Search & Pratinjau (SEO)..."
          rows={2}
          className="w-full bg-transparent text-base text-[var(--text-muted)] font-medium placeholder:text-[var(--text-muted)]/40 resize-none border-none outline-none focus:ring-0 p-0 leading-relaxed"
        />
      </div>

      <div className="w-16 h-1 bg-[var(--border-app)] rounded-full my-4" />

      {/* Editor Utama Tiptap */}
      <div className="w-full min-h-[500px]">
        <RichTextEditor value={content} onChange={setContent} />
      </div>
    </div>
  );
}
  