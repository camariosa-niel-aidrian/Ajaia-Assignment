# DocSpace — Lightweight Collaborative Document Editor

Built for the Ajaia AI-Native Full Stack Developer assignment.

## Stack

- **Frontend**: Next.js 14 (App Router) + React + TypeScript + Tailwind CSS
- **Editor**: Tiptap (rich text: bold, italic, underline, headings, bullet/numbered lists)
- **Backend / DB / Auth / Storage**: Supabase (Postgres + Auth + Row Level Security)
- **Testing**: Vitest
- **Deployment**: Vercel

## Features Implemented

- Create, rename, and edit documents with rich-text formatting
- Autosave (debounced, 800ms after last keystroke) with a visible save-state indicator
- Import a `.txt` or `.md` file as a new document
- Share a document with another user by email (owner-only)
- Owned vs. shared documents are visually distinguished on the dashboard
- Shared documents are read-only for the recipient (see ARCHITECTURE.md for reasoning)
- Row Level Security in Postgres enforces access control at the database layer, not just the UI

## Local Setup

### 1. Clone and install

```bash
npm install
```

### 2. Create a Supabase project

- Go to [supabase.com](https://supabase.com) and create a new (free) project.
- In the SQL Editor, run the contents of `supabase/schema.sql`. This creates
  the `documents` and `document_shares` tables, RLS policies, and a storage
  bucket.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from
your Supabase project's **Settings → API** page.

### 4. Create test accounts

In the Supabase dashboard, go to **Authentication → Users → Add user** and
create two test accounts, e.g.:

- `alice@test.com` / `password123`
- `bob@test.com` / `password123`

(Or just sign up for these directly from the app's own sign-up form.)

### 5. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

### 6. Run tests

```bash
npm run test
```

## How to Test the Sharing Flow

1. Sign in as Alice, create a document, write something.
2. Click **Share**, enter `bob@test.com`.
3. Sign out, sign in as Bob.
4. Bob sees the document under "Shared with you" on the dashboard, and can
   open it in read-only mode.

## Known Limitations / Scope Cuts

See `ARCHITECTURE.md` for the full reasoning. Summary:

- Only `.txt` and `.md` files are supported for import (not `.docx`/`.pdf`).
- Shared access is read-only (no edit permissions in this scope).
- No real-time collaborative editing (single-editor-at-a-time assumption).
- Sharing is by exact email match; no invite-link flow.
