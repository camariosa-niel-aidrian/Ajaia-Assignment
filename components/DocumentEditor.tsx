"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import Toolbar from "./Toolbar";
import { supabase } from "@/lib/supabaseClient";

interface Props {
  documentId: string;
  initialContent: Record<string, unknown>;
  editable: boolean;
}

type SaveState = "saved" | "saving" | "unsaved";

export default function DocumentEditor({ documentId, initialContent, editable }: Props) {
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    editable,
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content:
      initialContent && Object.keys(initialContent).length > 0
        ? initialContent
        : "<p></p>",
    onUpdate: ({ editor }) => {
      setSaveState("unsaved");
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        setSaveState("saving");
        const json = editor.getJSON();
        const { error } = await supabase
          .from("documents")
          .update({ content: json })
          .eq("id", documentId);
        setSaveState(error ? "unsaved" : "saved");
      }, 800); // debounce: avoid a network write on every keystroke
    },
  });

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between px-3 pt-2 text-xs text-gray-400">
        <span>
          {saveState === "saved" && "All changes saved"}
          {saveState === "saving" && "Saving…"}
          {saveState === "unsaved" && "Unsaved changes"}
        </span>
      </div>
      {editable && <Toolbar editor={editor} />}
      <div className="rounded-b-lg border-x border-b bg-white">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
