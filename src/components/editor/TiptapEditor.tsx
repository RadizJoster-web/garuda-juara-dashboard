"use client";

import React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Link as LinkIcon,
  ImageIcon,
} from "lucide-react";

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Tulis isi berita selengkapnya di sini...",
      }),
      LinkExtension.configure({ openOnClick: false }),
      ImageExtension,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="rounded-2xl border border-[var(--border-app)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Toolbar */}
      <div className="p-2 border-b border-[var(--border-app)] bg-[var(--bg-elevated)] flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-lg text-xs font-semibold ${editor.isActive("bold") ? "bg-[var(--primary)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-lg text-xs font-semibold ${editor.isActive("italic") ? "bg-[var(--primary)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={`p-2 rounded-lg text-xs font-semibold ${editor.isActive("heading", { level: 1 }) ? "bg-[var(--primary)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
        >
          <Heading1 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`p-2 rounded-lg text-xs font-semibold ${editor.isActive("heading", { level: 2 }) ? "bg-[var(--primary)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-lg text-xs font-semibold ${editor.isActive("bulletList") ? "bg-[var(--primary)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-lg text-xs font-semibold ${editor.isActive("orderedList") ? "bg-[var(--primary)] text-white" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"}`}
        >
          <ListOrdered className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Box */}
      <div className="p-4 min-h-[300px] text-sm text-[var(--text-main)]">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
