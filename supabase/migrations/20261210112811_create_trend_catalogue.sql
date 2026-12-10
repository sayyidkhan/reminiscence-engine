create table public.trends (
  slug text primary key,
  name text not null,
  era_year smallint not null check (era_year between 1900 and 2100),
  description text not null
);

alter table public.trends enable row level security;

revoke all on table public.trends from public, anon, authenticated;
grant select on table public.trends to anon;

create policy "Visitors can read catalogue trends"
  on public.trends
  for select
  to anon
  using (true);

insert into public.trends (slug, name, era_year, description)
values
  ('bottle-flip-challenge', 'Bottle Flip Challenge', 2016, 'Land an upright bottle in a quick tabletop challenge.'),
  ('mannequin-challenge', 'Mannequin Challenge', 2016, 'Freeze the scene and capture a group in mid-action.'),
  ('fidget-spinners', 'Fidget Spinners', 2017, 'Bring back the pocket toy for a timed spin-off.');
