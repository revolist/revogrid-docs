create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) > 0),
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'done')),
  priority integer not null default 2
    check (priority between 1 and 3),
  due_date date
);

create index tasks_owner_status_id
  on public.tasks (owner_id, status, id);

alter table public.tasks enable row level security;

revoke all on public.tasks from anon, authenticated;
grant select, delete on public.tasks to authenticated;
grant insert (title, status, priority, due_date)
  on public.tasks to authenticated;
grant update (title, status, priority, due_date)
  on public.tasks to authenticated;

create policy "Owners can read their tasks"
  on public.tasks for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Owners can create their tasks"
  on public.tasks for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Owners can edit their tasks"
  on public.tasks for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Owners can delete their tasks"
  on public.tasks for delete to authenticated
  using ((select auth.uid()) = owner_id);
