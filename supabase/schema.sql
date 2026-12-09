-- Bachai Phase 2: community price reports
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- What the browser (publishable key, role "anon") can do:
--   * add a report, which always starts as 'pending'
--   * read the approved summary view `community_prices`
-- It can NOT read raw reports, device codes, or change anything.

create table if not exists public.price_reports (
  id bigint generated always as identity primary key,
  item_key text not null
    check (char_length(item_key) between 3 and 120 and item_key ~ '^[a-z0-9_:]+$'),
  kind text not null check (kind in ('city', 'intercity', 'dish')),
  price integer not null check (price between 1 and 50000),
  device_id uuid not null,
  lang text check (lang in ('bn', 'en')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists price_reports_item_status on public.price_reports (item_key, status);
create index if not exists price_reports_device_time on public.price_reports (device_id, created_at);

alter table public.price_reports enable row level security;

-- Anyone may add a report, but only as 'pending'.
drop policy if exists "submit pending reports" on public.price_reports;
create policy "submit pending reports" on public.price_reports
  for insert to anon, authenticated
  with check (status = 'pending');

-- No select, update or delete policies: raw reports stay private.
revoke all on public.price_reports from anon, authenticated;
grant insert (item_key, kind, price, device_id, lang) on public.price_reports to anon, authenticated;

-- Spam limits: 30 reports per device per hour, and one report per item per device per day.
create or replace function public.limit_price_reports()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.price_reports
      where device_id = new.device_id and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Too many reports from this device. Please try again later.';
  end if;
  if exists (select 1 from public.price_reports
             where device_id = new.device_id and item_key = new.item_key
               and created_at > now() - interval '1 day') then
    raise exception 'This device already reported this item today.';
  end if;
  return new;
end;
$$;

drop trigger if exists limit_price_reports on public.price_reports;
create trigger limit_price_reports
  before insert on public.price_reports
  for each row execute function public.limit_price_reports();

-- Public summary: approved reports from the last 120 days, items with 3 or more reports.
-- The view runs with its owner's rights on purpose, so it can read the table that the
-- browser can't, and exposes only these aggregates (no device codes, no single reports).
create or replace view public.community_prices as
select
  item_key,
  count(*)::int as reports,
  round(percentile_cont(0.5) within group (order by price))::int as median,
  round(percentile_cont(0.25) within group (order by price))::int as p25,
  round(percentile_cont(0.75) within group (order by price))::int as p75,
  max(created_at) as last_report
from public.price_reports
where status = 'approved'
  and created_at > now() - interval '120 days'
group by item_key
having count(*) >= 3;

grant select on public.community_prices to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Moderation (run these yourself in the SQL Editor when you review reports)
-- ---------------------------------------------------------------------------
-- See what is waiting:
--   select id, item_key, price, created_at from public.price_reports
--   where status = 'pending' order by item_key, created_at;
--
-- Approve or reject by id:
--   update public.price_reports set status = 'approved' where id in (1, 2, 3);
--   update public.price_reports set status = 'rejected' where id in (4);
