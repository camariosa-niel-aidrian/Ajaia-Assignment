# AI Workflow Note

> **Fill this in honestly based on what you actually did.** This is a
> template with the scaffold work already described accurately — you need to
> add your own verification/testing/customization steps once you've run,
> tested, and modified this yourself. Don't submit claims about steps you
> didn't actually take.

## Which AI Tools I Used

- Claude (Anthropic) — used to scaffold the initial Next.js + Supabase +
  Tiptap project structure, including the database schema, RLS policies,
  and component boilerplate.
- [ADD: any tools you used afterward — Cursor, ChatGPT, Copilot, etc., and
  what you used each one for.]

## Where AI Materially Sped Up My Work

- **Boilerplate and wiring**: scaffolding the Next.js App Router structure,
  Supabase client setup, and Tiptap editor integration would normally take
  significant time just reading docs and getting the wiring right. AI
  generated a working starting point in minutes instead of hours, which
  left more of the timebox for [ADD: what you actually spent the saved time
  on — testing, refining the sharing flow, deployment, etc.]
- **SQL/RLS policy authoring**: Postgres Row Level Security policies have a
  lot of easy-to-get-wrong edge cases (e.g., resolving a user id from email
  under RLS restrictions). AI proposed the trigger-based approach for
  resolving `shared_with_id` server-side, which is a pattern I verified by
  [ADD: how you tested it — e.g., "creating two test accounts and confirming
  Bob could see Alice's shared doc but not her other private ones"].

## What AI-Generated Output I Changed or Rejected

[ADD — be specific. Examples of the kind of thing to note:]
- [ADD: Did you change the debounce timing? The file-type restriction
  copy? The read-only vs. editable sharing decision? Anything in the UI
  layout?]
- [ADD: Did you reject any AI suggestion — e.g., a more complex feature
  (real-time collaboration, OT/CRDT) that was scoped out on purpose?]

## How I Verified Correctness, UX Quality, and Implementation Reliability

[ADD — this section should describe what YOU actually did, e.g.:]
- Ran `npm run test` and confirmed all unit tests pass.
- Manually tested the full sharing flow with two real Supabase test
  accounts (Alice/Bob) to confirm RLS actually enforces access control,
  not just the UI.
- Tested the file import with a sample `.txt` file to confirm the
  paragraph-per-line conversion behaves as expected, including edge cases
  (empty file, file with blank lines).
- Read through the generated RLS policies line by line to confirm they
  match the intended access model before trusting them with real data.
- [ADD: anything else you personally checked before submitting.]

## Summary

I used AI as a scaffolding and pairing tool to move fast on infrastructure
and boilerplate, which let me spend my own judgment and time on the parts
that actually differentiate a good submission: the sharing/access model,
scope decisions, and making sure what shipped actually works end-to-end —
not just compiles.
