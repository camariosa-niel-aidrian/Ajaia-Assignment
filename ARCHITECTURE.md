# Architecture Note

## What I Prioritized

Given the 4-6 hour timebox, I optimized for **depth on the four core flows**
(create/edit, file import, sharing, persistence) over breadth. Concretely:

1. **A real editing experience over a custom one.** I used Tiptap instead of
   building a contenteditable-based editor from scratch. This is a
   deliberate leverage decision, not a scope cut — a hand-rolled rich text
   editor would have consumed most of the timebox on cursor/selection edge
   cases that don't demonstrate product judgment, just editor-internals
   trivia.

2. **Supabase for backend + auth + persistence in one.** Rather than hand-
   building a REST API, a database layer, and an auth system separately, I
   used Supabase's Postgres + Auth + Row Level Security. This let access
   control live at the database layer (RLS policies) rather than being
   re-implemented and potentially bypassed in application code — which is
   the more defensible engineering choice for a sharing feature, not just
   the faster one.

3. **Access control enforced at the database layer.** The `documents` and
   `document_shares` tables have RLS policies so that even if a client
   request is malformed or the frontend has a bug, a user can never read a
   document they don't own or that wasn't shared with them. This was a
   deliberate choice over doing access checks only in the UI.

## Deliberate Scope Cuts

- **Read-only sharing, not collaborative editing.** The prompt says
  "one user can share a document with another" and explicitly separates
  real-time collaboration into the optional stretch section. I implemented
  sharing as read-only access rather than building operational-transform or
  CRDT-based concurrent editing, which is a multi-day problem on its own.
  This keeps the core sharing flow correct and demonstrable within scope.

- **File import limited to `.txt` and `.md`.** Converting `.docx` or `.pdf`
  into clean rich text is a nontrivial parsing problem (structure, styles,
  embedded images). Plain text import demonstrates the same product flow —
  file in, editable document out — without that complexity. This is stated
  clearly in the UI (accept filter) and in the README.

- **Sharing by exact email match, no invite links.** Simpler to reason about
  and test within the timebox; an invite-link system with token expiry is a
  reasonable next iteration, not a core requirement.

- **No real-time presence or live cursors.** Explicitly listed as a stretch
  goal in the prompt; skipped to protect time for core correctness.

## What I'd Build Next With Another 2-4 Hours

1. **Editable shared access** — a permission level (view vs. edit) on
   `document_shares`, plus last-write-wins conflict handling for concurrent
   edits from two editors.
2. **Better file import** — support `.docx` via a library like `mammoth` to
   preserve basic formatting instead of flattening to plain paragraphs.
3. **Optimistic UI for sharing** — currently the share list re-fetches after
   every insert/delete; an optimistic update would feel snappier.
4. **Document version history** — one of the listed stretch goals; the
   `updated_at` trigger already in place would make a simple append-only
   revision log straightforward to add.

## Why Supabase Over a Custom Node/Express Backend

This was the single highest-leverage decision in the build. A custom
backend would have meant writing and testing: user signup/login, session
management, password hashing, a REST layer for CRUD, and manual
authorization checks on every endpoint — none of which demonstrates more
product or engineering judgment than using a well-audited managed service
for it. It let the available time go toward the parts of the assignment
that are actually being evaluated: the editing experience, the sharing
model, and clear tradeoff decisions — rather than backend plumbing.
