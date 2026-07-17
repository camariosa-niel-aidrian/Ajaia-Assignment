"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import AuthGate from "@/components/AuthGate";
import DocumentEditor from "@/components/DocumentEditor";
import ShareModal from "@/components/ShareModal";
import { supabase } from "@/lib/supabaseClient";
import type { DocumentRow } from "@/lib/types";

function DocPage({ session }: { session: Session }) {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [doc, setDoc] = useState<DocumentRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from("documents")
        .select("*")
        .eq("id", id)
        .single();
      if (error || !data) {
        setNotFound(true);
      } else {
        setDoc(data);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-gray-400">Loading…</div>;
  }

  if (notFound || !doc) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 text-gray-500">
        <p>Document not found, or you don't have access to it.</p>
        <button onClick={() => router.push("/")} className="text-sm underline">
          Back to your documents
        </button>
      </div>
    );
  }

  const isOwner = doc.owner_id === session.user.id;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/")} className="text-sm text-gray-400 hover:text-black">
            ← Back
          </button>
          <h1 className="text-sm font-semibold">{doc.title}</h1>
          {!isOwner && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
              Shared with you (read-only)
            </span>
          )}
        </div>
        {isOwner && (
          <button
            onClick={() => setShowShare(true)}
            className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
          >
            Share
          </button>
        )}
      </header>

      <main className="py-6">
        <DocumentEditor
          documentId={doc.id}
          initialContent={doc.content}
          editable={isOwner}
        />
      </main>

      {showShare && <ShareModal documentId={doc.id} onClose={() => setShowShare(false)} />}
    </div>
  );
}

export default function Page() {
  return <AuthGate>{(session) => <DocPage session={session} />}</AuthGate>;
}
