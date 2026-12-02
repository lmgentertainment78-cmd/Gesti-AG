begin;

create table public.gestiag_office_calendar (
  id boolean primary key default true check (id),
  opens_on date not null,
  closes_on date not null check (closes_on >= opens_on),
  weekdays smallint[] not null
    check (cardinality(weekdays) > 0 and weekdays <@ array[1,2,3,4,5,6,7]::smallint[])
);

create table public.gestiag_office_blocked_days (
  day date primary key
);

alter table public.gestiag_office_calendar enable row level security;
alter table public.gestiag_office_blocked_days enable row level security;
revoke all on public.gestiag_office_calendar, public.gestiag_office_blocked_days from public, anon, authenticated;

create function public.gestiag_office_available_days(from_day date, through_day date)
returns table (day date)
language sql stable security definer set search_path = ''
as $$
  select c.day::date
  from public.gestiag_office_calendar as settings
  cross join lateral pg_catalog.generate_series(
    greatest(from_day, settings.opens_on, (pg_catalog.now() at time zone 'Europe/Paris')::date)::timestamp,
    least(through_day, settings.closes_on, from_day + 61)::timestamp,
    interval '1 day'
  ) as c(day)
  where from_day is not null and through_day >= from_day
    and extract(isodow from c.day)::smallint = any(settings.weekdays)
    and not exists (select 1 from public.gestiag_office_blocked_days b where b.day = c.day::date)
  order by c.day;
$$;

revoke all on function public.gestiag_office_available_days(date, date) from public;
grant execute on function public.gestiag_office_available_days(date, date) to anon, authenticated;

commit;
