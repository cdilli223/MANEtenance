create table if not exists public.reports (
  id uuid primary key,
  name text not null check (char_length(name) between 1 and 100),
  uni text not null check (uni ~ '^[a-z]{2,3}[0-9]{1,4}$'),
  location_id text not null,
  location_name text not null,
  appliance text not null,
  area text,
  issue_type text not null,
  description text check (description is null or char_length(description) <= 500),
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
revoke all on table public.reports from anon, authenticated;
grant insert on table public.reports to service_role;
