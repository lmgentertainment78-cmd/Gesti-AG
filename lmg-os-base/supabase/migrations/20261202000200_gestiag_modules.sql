begin;

create table public.gestiag_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  client_id uuid references public.gestiag_clients(id),
  internal boolean not null default false,
  due_on date,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'done', 'archived')),
  check (not internal or client_id is null)
);

create table public.gestiag_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.gestiag_projects(id),
  title text not null check (length(btrim(title)) > 0),
  due_on date,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'done'))
);

create table public.gestiag_finance_records (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.gestiag_clients(id),
  title text not null check (length(btrim(title)) > 0),
  kind text not null check (kind in ('quote', 'invoice', 'contract')),
  amount_cents integer check (amount_cents >= 0),
  due_on date,
  status text not null default 'draft',
  check ((kind = 'quote' and status in ('draft', 'sent', 'accepted', 'archived'))
      or (kind = 'invoice' and status in ('draft', 'sent', 'paid', 'archived'))
      or (kind = 'contract' and status in ('draft', 'sent', 'signed', 'archived')))
);

create table public.gestiag_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  scheduled_on date,
  status text not null default 'draft' check (status in ('draft', 'planned', 'published', 'archived'))
);

create table public.gestiag_procedures (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  body text not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived'))
);

create index gestiag_tasks_project_idx on public.gestiag_tasks (project_id);
create index gestiag_tasks_due_idx on public.gestiag_tasks (due_on);

do $$
declare
  table_name text;
  access_rule text;
begin
  foreach table_name in array array['gestiag_projects','gestiag_tasks','gestiag_finance_records','gestiag_campaigns','gestiag_procedures']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from anon, authenticated', table_name);
    execute format('grant select on table public.%I to authenticated', table_name);
    access_rule := '(select auth.jwt()) -> ''app_metadata'' -> ''gestiag_os_access'' = ''true''::jsonb';
    if table_name in ('gestiag_finance_records','gestiag_procedures') then
      access_rule := access_rule || ' and (select auth.jwt()) -> ''app_metadata'' -> ''gestiag_os_admin'' = ''true''::jsonb';
    end if;
    execute format('create policy gestiag_module_read on public.%I for select to authenticated using (%s)', table_name, access_rule);
  end loop;
end
$$;

commit;
