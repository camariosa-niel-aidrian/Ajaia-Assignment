-- Run this in the Supabase SQL Editor (Project -> SQL Editor -> New Query)
-- This sets up: documents table, sharing table, and Row Level Security so
-- users can only see documents they own or that were shared with them.

-- 1. Documents table
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled Document',
  content jsonb not null default '{}'::jsonb, -- Tiptap JSON content
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Sharing table (who a document has been shared with)
create table if not exists document_shares (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  shared_with_email text not null,
  shared_with_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (document_id, shared_with_email)
);

-- 3. Keep updated_at fresh on edit
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_documents_updated_at on documents;
create trigger trg_documents_updated_at
  before update on documents
  for each row execute procedure set_updated_at();

-- 4. Row Level Security
alter table documents enable row level security;
alter table document_shares enable row level security;

-- Owners can do everything with their own documents
create policy "owners full access" on documents
  for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Users can read documents shared with them
create policy "shared users can read" on documents
  for select
  using (
    exists (
      select 1 from document_shares
      where document_shares.document_id = documents.id
        and document_shares.shared_with_id = auth.uid()
    )
  );

-- Owners can manage shares on their own documents
create policy "owners manage shares" on document_shares
  for all
  using (
    exists (
      select 1 from documents
      where documents.id = document_shares.document_id
        and documents.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from documents
      where documents.id = document_shares.document_id
        and documents.owner_id = auth.uid()
    )
  );

-- Shared users can see their own share row (so the UI can tell them apart)
create policy "shared users can see own share row" on document_shares
  for select
  using (shared_with_id = auth.uid());

-- 5. Storage bucket for uploaded files (create via dashboard or this call)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', false)
on conflict (id) do nothing;

create policy "authenticated users can upload"
  on storage.objects for insert
  with check (bucket_id = 'uploads' and auth.role() = 'authenticated');

create policy "authenticated users can read their uploads"
  on storage.objects for select
  using (bucket_id = 'uploads' and auth.role() = 'authenticated');

-- 6. Resolve shared_with_id automatically from email.
-- The client (anon key) cannot query auth.users directly under RLS, so we
-- resolve the id server-side via a SECURITY DEFINER trigger. If the invited
-- user hasn't signed up yet, shared_with_id stays null until they do (handled
-- by trigger #2 below on new user signup).
create or replace function resolve_share_user()
returns trigger as $$
begin
  select id into new.shared_with_id
  from auth.users
  where lower(email) = lower(new.shared_with_email)
  limit 1;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_resolve_share_user on document_shares;
create trigger trg_resolve_share_user
  before insert on document_shares
  for each row execute procedure resolve_share_user();

-- Backfill: if someone signs up AFTER being invited by email, link existing
-- pending shares to their new user id.
create or replace function backfill_shares_on_signup()
returns trigger as $$
begin
  update document_shares
  set shared_with_id = new.id
  where lower(shared_with_email) = lower(new.email)
    and shared_with_id is null;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_backfill_shares on auth.users;
create trigger trg_backfill_shares
  after insert on auth.users
  for each row execute procedure backfill_shares_on_signup();

-- 7. Seed note: create test users via Supabase Auth dashboard, e.g.
--    alice@test.com / password123
--    bob@test.com   / password123
-- Then use their emails in the share dialog inside the app.
