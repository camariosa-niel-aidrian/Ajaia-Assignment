"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import AuthGate from "@/components/AuthGate";
import FileUpload from "@/components/FileUpload";
import { supabase } from "@/lib/supabaseClient";
import { plainTextToTiptapJSON } from "@/lib/importText";
import type { DocumentListItem } from "@/lib/types";

function Dashboard({ session }: { session: Session }) {
  const router = useRouter();
  const [docs, setDocs] = useState<DocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    // RLS ensures this only returns documents the user owns or that were
    // shared with them — no client-side filtering needed for correctness.
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .order("updated_at", { ascending: false });

    console.log("Documents:", data);
    console.log("Error:", error);

    if (!error && data) {
      const withOwnership = data.map((d) => ({
        ...d,
        isOwner: d.owner_id === session.user.id,
      }));
      setDocs(withOwnership);
    }
    setLoading(false);
  }, [session.user.id]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function createDocument(
  title = "Untitled Document",
  content: Record<string, unknown> = {}
) {
  console.log("Session:", session);

  const { data, error } = await supabase
    .from("documents")
    .insert({
      title,
      content,
      owner_id: session.user.id,
    })
    .select()
    .single();

  console.log("Data:", data);
  console.log("Error:", error);
  console.log(session);

  if (error) {
    alert(error.message);
    return;
  }

  router.push(`/doc/${data.id}`);
}

  async function handleImport(title: string, plainText: string) {
    const content = plainTextToTiptapJSON(plainText);
    await createDocument(title, content);
  }

  async function handleRename(id: string, currentTitle: string) {
    const title = window.prompt("Rename document", currentTitle);
    if (title === null || title.trim() === "") return;
    await supabase.from("documents").update({ title }).eq("id", id);
    loadDocs();
  }

  const owned = docs.filter((d) => d.isOwner);
  const shared = docs.filter((d) => !d.isOwner);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold">DocSpace</h1>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span>{session.user.email}</span>
          <button
            onClick={() => supabase.auth.signOut()}
            className="rounded border px-2 py-1 text-xs hover:bg-gray-50"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <button
            onClick={() => createDocument()}
            className="rounded bg-black px-4 py-2 text-sm font-medium text-white"
          >
            + New document
          </button>
          <FileUpload onImport={handleImport} />
        </div>

        {loading ? (
          <p className="text-sm text-gray-400">Loading documents…</p>
        ) : (
          <>
            <section className="mb-8">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Your documents
              </h2>
              {owned.length === 0 && (
                <p className="text-sm text-gray-400">No documents yet — create one above.</p>
              )}
              <ul className="space-y-2">
                {owned.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between rounded border bg-white px-4 py-3"
                  >
                    <button
                      onClick={() => router.push(`/doc/${doc.id}`)}
                      className="text-left text-sm font-medium hover:underline"
                    >
                      {doc.title}
                    </button>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span>{new Date(doc.updated_at).toLocaleString()}</span>
                      <button
                        onClick={() => handleRename(doc.id, doc.title)}
                        className="text-gray-400 hover:text-black"
                      >
                        Rename
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Shared with you
              </h2>
              {shared.length === 0 && (
                <p className="text-sm text-gray-400">Nothing has been shared with you yet.</p>
              )}
              <ul className="space-y-2">
                {shared.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between rounded border border-blue-100 bg-blue-50 px-4 py-3"
                  >
                    <button
                      onClick={() => router.push(`/doc/${doc.id}`)}
                      className="text-left text-sm font-medium hover:underline"
                    >
                      {doc.title}
                    </button>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                      Shared
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function Page() {
  return <AuthGate>{(session) => <Dashboard session={session} />}</AuthGate>;
}
