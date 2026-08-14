"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import ScoreBuilderModal from "./ScoreBuilderModal";
import LinkModal from "./LinkModal";
import ImageInsertModal from "./ImageInsertModal";
import { Scoreboard } from "@/lib/ScoreboardExtension";

import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  Unlink,
  Trophy,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({
  value,
  onChange,
}: RichTextEditorProps) {
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
        bulletList: {},
        orderedList: {},
      }),
      ImageExtension.configure({
        allowBase64: true,
        HTMLAttributes: {
          class:
            "rounded-2xl max-w-full h-auto my-4 border border-[var(--border-app)]",
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-[var(--primary)] underline font-bold italic",
        },
      }),
      Scoreboard,
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "");
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="w-full border border-[var(--border-app)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden shadow-sm outline-none">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 p-3 border-b border-[var(--border-app)] bg-[var(--bg-elevated)]">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("bold")
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <Bold className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("italic")
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <Italic className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-[var(--border-app)] mx-1" />

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("heading", { level: 1 })
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <Heading1 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("heading", { level: 2 })
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <Heading2 className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-[var(--border-app)] mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("bulletList")
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <List className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("orderedList")
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-[var(--border-app)] mx-1" />

        <button
          type="button"
          onClick={() => setIsLinkModalOpen(true)}
          className={`p-2 rounded-lg cursor-pointer ${
            editor.isActive("link")
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          }`}
        >
          <LinkIcon className="w-4 h-4" />
        </button>

        {editor.isActive("link") && (
          <button
            type="button"
            onClick={() => editor.chain().focus().unsetLink().run()}
            className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
          >
            <Unlink className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsImageModalOpen(true)}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface)] cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setIsScoreModalOpen(true)}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 text-xs font-bold hover:bg-amber-500/25 transition cursor-pointer"
        >
          <Trophy className="w-3.5 h-3.5 text-amber-500" />
          <span>Papan Skor</span>
        </button>
      </div>

      {/* Area Menulis Konten (Tanpa kelas prose ganda di div luar) */}
      <div
        onClick={() => editor.chain().focus().run()}
        className="prose dark:prose-invert max-w-none min-h-[400px] text-sm text-[var(--text-main)] leading-relaxed focus:outline-none outline-none [&_*]:focus:outline-none [&_*]:focus:ring-0 [&_*]:outline-none [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:my-3 [&_ul]:list-disc [&_ul]:ml-5 [&_ol]:list-decimal [&_ol]:ml-5 [&_li]:my-1 p-5"
      >
        <EditorContent editor={editor} /> 
      </div>

      {/* Modal Custom */}
      <LinkModal
        isOpen={isLinkModalOpen}
        initialUrl={editor.getAttributes("link").href || ""}
        onClose={() => setIsLinkModalOpen(false)}
        onApply={(url, label) => {
          if (label) {
            editor
              .chain()
              .focus()
              .insertContent(`<a href="${url}">${label}</a>`)
              .run();
          } else {
            editor
              .chain()
              .focus()
              .extendMarkRange("link")
              .setLink({ href: url })
              .run();
          }
        }}
      />

      <ImageInsertModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onInsert={(url, alt) => {
          editor.chain().focus().setImage({ src: url, alt }).run();
        }}
      />

      <ScoreBuilderModal
        isOpen={isScoreModalOpen}
        onClose={() => setIsScoreModalOpen(false)}
        onInsertScore={(data) => {
          editor.commands.setScoreboard(data);
        }}
      />
    </div>
  );
}
