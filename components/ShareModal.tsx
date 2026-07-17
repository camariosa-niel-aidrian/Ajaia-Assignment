"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { DocumentShareRow } from "@/lib/types";

interface Props {
  documentId: string;
  onClose: () => void;
}

export default function ShareModal({ documentId, onClose }: Props) {
  const [email, setEmail] = useState("");
  const [shares, setShares] = useState<DocumentShareRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadShares() {
    const { data } = await supabase
      .from("document_shares")
      .select("*")
      .eq("document_id", documentId);
    setShares(data ?? []);
  }

  useEffect(() => {
    loadShares();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId]);

  async function handleShare(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // shared_with_id is resolved server-side by a Postgres trigger
    // (see supabase/schema.sql: resolve_share_user) — the anon client
    // cannot query auth.users directly, so this is handled at the DB layer.
    const { error } = await supabase.rpc("share_document", {
      p_document_id: documentId,
      p_email: email.trim().toLowerCase(),
    });

    if (error) {
      setError(error.message);
    } else {
      setEmail("");
      loadShares();
    }
    setLoading(false);
  }

  async function handleRemove(shareId: string) {
    await supabase.from("document_shares").delete().eq("id", shareId);
    loadShares();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-96 rounded-lg bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Share this document</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            ✕
          </button>
        </div>
        <form onSubmit={handleShare} className="mb-4 flex gap-2">
          <input
            type="email"
            required
            placeholder="teammate@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 rounded border px-2 py-1 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-black px-3 py-1 text-sm text-white disabled:opacity-50"
          >
            Share
          </button>
        </form>
        {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
        <div className="space-y-1">
          {shares.length === 0 && (
            <p className="text-xs text-gray-400">Not shared with anyone yet.</p>
          )}
          {shares.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded bg-gray-50 px-2 py-1 text-xs"
            >
              <span>{s.shared_with_email}</span>
              <button
                onClick={() => handleRemove(s.id)}
                className="text-gray-400 hover:text-red-600"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
