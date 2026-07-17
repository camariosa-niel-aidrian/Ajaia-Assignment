# SUBMISSION.md

## What's Included

- [ ] Source code (this repository/folder)
- [ ] `README.md` — local setup and run instructions
- [ ] `ARCHITECTURE.md` — what was prioritized and why
- [ ] `AI_WORKFLOW.md` — AI tool usage note
- [ ] `supabase/schema.sql` — full database schema, RLS policies, triggers
- [ ] Live deployment URL: **[ADD your Vercel URL here]**
- [ ] Walkthrough video URL: **[ADD your Loom/YouTube link here]**
- [ ] Test accounts for reviewers:
  - Owner account: **[ADD email/password]**
  - Recipient account (has a doc shared with them): **[ADD email/password]**

## What's Working

- Document creation, renaming, and rich-text editing (bold, italic,
  underline, headings, bullet/numbered lists)
- Autosave with visible save-state indicator
- File import (`.txt` / `.md` → new document)
- Sharing by email with owned/shared distinction on the dashboard
- Persistence and access control enforced via Postgres Row Level Security
- One automated test suite (`tests/importText.test.ts`)

## What's Incomplete / Known Limitations

- Shared access is read-only (no collaborative editing)
- File import supports `.txt`/`.md` only, not `.docx`/`.pdf`
- No real-time presence, comments, or version history (listed as stretch
  goals in the prompt; intentionally deprioritized — see ARCHITECTURE.md)
- [ADD: anything else you know is rough or unfinished when you submit]

## What I'd Build Next With Another 2-4 Hours

See the corresponding section in `ARCHITECTURE.md`.
