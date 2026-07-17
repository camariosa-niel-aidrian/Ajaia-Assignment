"use client";

import { useRef, useState } from "react";

interface Props {
  onImport: (title: string, plainText: string) => Promise<void>;
}

// Scope cut (documented in ARCHITECTURE.md): only .txt and .md are supported.
// Rationale: turning arbitrary file formats (.docx, .pdf) into clean rich text
// is a project on its own — plain text import demonstrates the same product
// flow (file -> editable document) without that complexity.
const SUPPORTED_EXTENSIONS = [".txt", ".md"];

export default function FileUpload({ onImport }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    const isSupported = SUPPORTED_EXTENSIONS.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );
    if (!isSupported) {
      setError("Only .txt and .md files are supported for import.");
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      const title = file.name.replace(/\.(txt|md)$/i, "");
      await onImport(title, text);
    } catch (err) {
      setError("Could not read that file. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <label className="cursor-pointer rounded border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
        {busy ? "Importing…" : "Import .txt / .md as new document"}
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.md"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </label>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
