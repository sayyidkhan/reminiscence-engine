create schema campaign_private;
revoke all on schema campaign_private from public;
grant usage on schema campaign_private to service_role;

create table campaign_private.generation_limit (
  singleton boolean primary key default true check (singleton),
  hour_start timestamptz not null,
  requests integer not null check (requests between 1 and 30)
);

alter table campaign_private.generation_limit enable row level security;
grant select, insert, update on campaign_private.generation_limit to service_role;

create function public.reserve_campaign_generation()
returns boolean
language sql
security invoker
set search_path = ''
as $$
  with reserved as (
    insert into campaign_private.generation_limit as quota (hour_start, requests)
    values (date_trunc('hour', now()), 1)
    on conflict (singleton) do update
    set hour_start = excluded.hour_start,
        requests = case when quota.hour_start < excluded.hour_start
          then 1 else quota.requests + 1 end
    where quota.hour_start < excluded.hour_start
       or (quota.hour_start = excluded.hour_start and quota.requests < 30)
    returning 1
  )
  select exists (select from reserved);
$$;

revoke all on function public.reserve_campaign_generation() from public, anon, authenticated;
grant execute on function public.reserve_campaign_generation() to service_role;
