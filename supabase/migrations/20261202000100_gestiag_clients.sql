begin;

create table public.gestiag_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  contact_name text,
  email text,
  status text not null default 'active' check (status in ('active', 'paused', 'archived')),
  created_at timestamptz not null default now()
);

create table public.gestiag_client_objectives (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.gestiag_clients(id),
  title text not null check (length(btrim(title)) > 0),
  due_on date,
  progress integer not null default 0 check (progress between 0 and 100)
);

create table public.gestiag_client_validations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.gestiag_clients(id),
  title text not null check (length(btrim(title)) > 0),
  due_on date,
  status text not null default 'pending' check (status in ('pending', 'approved', 'changes_requested'))
);

create index gestiag_client_objectives_client_idx on public.gestiag_client_objectives (client_id);
create index gestiag_client_validations_client_idx on public.gestiag_client_validations (client_id);

do $$
declare table_name text;
begin
  foreach table_name in array array['gestiag_clients', 'gestiag_client_objectives', 'gestiag_client_validations']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from anon, authenticated', table_name);
    execute format('grant select on table public.%I to authenticated', table_name);
    execute format('create policy gestiag_team_read on public.%I for select to authenticated using ((select auth.jwt()) -> ''app_metadata'' -> ''gestiag_os_access'' = ''true''::jsonb)', table_name);
  end loop;
end
$$;

commit;
