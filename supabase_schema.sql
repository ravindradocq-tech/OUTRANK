-- Phase 2 database schema
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website_url text not null unique,
  description text,
  bid_amount numeric(10,2) not null default 0,
  clicks integer not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_bid_idx on listings (bid_amount desc);
create index if not exists listings_status_idx on listings (status);

-- For production, enable RLS and expose only safe operations through server-side APIs.
alter table listings enable row level security;

create policy "public can read active listings"
on listings for select
using (status = 'active');

-- Do NOT add a public insert/update policy for real-money bids.
-- Real payments should update bids only from a trusted server/webhook.
