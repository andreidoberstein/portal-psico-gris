"use client";

import React, { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";

interface TipTapEditorProps {
  content: string;
  onChange: (content: string) => void;
  editable?: boolean;
  placeholder?: string;
}

export default function TipTapEditor({ 
  content, 
  onChange, 
  editable = true, 
  placeholder = "Comece a escrever a evolução clínica..." 
}: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
      CharacterCount,
    ],
    immediatelyRender: false,
    content: content,
    editable: editable,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none min-h-[300px] max-w-none text-taupe-dark font-medium leading-relaxed',
      },
    },
  });

  // Update content if it changes externally (e.g. when switching sessions)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(editable);
    }
  }, [editable, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="relative w-full">
      <EditorContent editor={editor} />
      {editable && (
         <div className="absolute -bottom-6 right-0 text-[10px] font-bold uppercase tracking-widest text-taupe-text/20">
            {editor.storage.characterCount.characters()} caracteres
         </div>
      )}
    </div>
  );
}
