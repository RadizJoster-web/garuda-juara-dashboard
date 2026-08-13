"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Toolbar } from "@/components/editor/RichTextEditor/Toolbar";
import { LinkModal } from "@/components/editor/RichTextEditor/LinkModal";
import { ImageEmbedModal } from "@/components/editor/RichTextEditor/ImageEmbedModal";
import { ScoreCardExtension } from "@/components/editor/RichTextEditor/extensions/scoreCardExtension";
import { ScoreBuilderModal } from "@/components/editor/ScoreBuilderModal";
import type { ScoreData } from "@/lib/types/article";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  content,
  onChange,
  placeholder = "Mulai tulis berita di sini...",
}: RichTextEditorProps) {
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showScoreModal, setShowScoreModal] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      LinkExtension.configure({ openOnClick: false, autolink: true }),
      ImageExtension.configure({ HTMLAttributes: { class: "rounded-xl" } }),
      Placeholder.configure({ placeholder }),
      ScoreCardExtension,
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none min-h-[420px] px-4 py-4 sm:px-6 sm:py-6 focus:outline-none text-[var(--text-main)] prose-headings:text-[var(--text-main)] prose-p:text-[var(--text-main)] prose-strong:text-[var(--text-main)] prose-blockquote:border-[var(--primary)] prose-blockquote:text-[var(--text-muted)] prose-a:text-[var(--primary)] prose-hr:border-[var(--border-app)]",
      },
    },
  });

  if (!editor) {
    return (
      <div className="animate-pulse rounded-xl border border-[var(--border-app)] bg-[var(--bg-elevated)] h-[480px]" />
    );
  }

  function handleLinkSubmit(url: string) {
    editor!.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    setShowLinkModal(false);
  }

  function handleImageSubmit(src: string, alt: string) {
    editor!.chain().focus().setImage({ src, alt }).run();
    setShowImageModal(false);
  }

  function handleScoreSubmit(data: ScoreData) {
    editor!.chain().focus().insertScoreCard(data).run();
    setShowScoreModal(false);
  }

  return (
    <div className="rounded-xl border border-[var(--border-app)] bg-[var(--bg-surface)]">
      <Toolbar
        editor={editor}
        onRequestLink={() => setShowLinkModal(true)}
        onRequestImage={() => setShowImageModal(true)}
        onRequestScore={() => setShowScoreModal(true)}
      />
      <div className="rounded-b-xl border border-t-0 border-[var(--border-app)]">
        <EditorContent editor={editor} />
      </div>

      {showLinkModal && (
        <LinkModal
          initialUrl={editor.getAttributes("link").href ?? ""}
          onCancel={() => setShowLinkModal(false)}
          onSubmit={handleLinkSubmit}
        />
      )}
      {showImageModal && (
        <ImageEmbedModal onCancel={() => setShowImageModal(false)} onSubmit={handleImageSubmit} />
      )}
      {showScoreModal && (
        <ScoreBuilderModal onCancel={() => setShowScoreModal(false)} onSubmit={handleScoreSubmit} />
      )}
    </div>
  );
}
