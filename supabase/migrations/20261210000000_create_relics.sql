-- Keep Austin Buried: lost and legendary Austin places
create table if not exists public.relics (
  id text primary key,
  name text not null,
  category text not null check (category in ('Music Venue','Restaurant','Bar','Café','Shops & Hangouts')),
  opened text,                   -- display string, e.g. '1970' or 'c. 1985'; null when unknown
  closed_year int,               -- null when still open or unverified
  status text not null default 'closed' check (status in ('closed','open','unverified')),
  address text,
  lng double precision not null,
  lat double precision not null,
  story text not null,
  now_there text not null,
  insider text not null default '',
  image_url text,
  emoji text,
  sign_bar text check (sign_bar in ('original','reproduction')),
  verify text,                   -- what still needs fact-checking
  created_at timestamptz not null default now()
);

alter table public.relics enable row level security;

-- Demo: anyone can read. Writes only via the dashboard / service role.
create policy "Public read relics" on public.relics for select to anon, authenticated using (true);
