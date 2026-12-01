-- RecycleX Script 2: Auto profiles + Row Level Security

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, full_name, email)
select id, raw_user_meta_data ->> 'full_name', email
from auth.users
on conflict (id) do nothing;

alter table public.profiles           enable row level security;
alter table public.waste_scans        enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.chat_messages      enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "scans_select_own" on public.waste_scans;
create policy "scans_select_own" on public.waste_scans
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "scans_insert_own" on public.waste_scans;
create policy "scans_insert_own" on public.waste_scans
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "scans_delete_own" on public.waste_scans;
create policy "scans_delete_own" on public.waste_scans
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "convos_select_own" on public.chat_conversations;
create policy "convos_select_own" on public.chat_conversations
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "convos_insert_own" on public.chat_conversations;
create policy "convos_insert_own" on public.chat_conversations
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "convos_delete_own" on public.chat_conversations;
create policy "convos_delete_own" on public.chat_conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "messages_select_own" on public.chat_messages;
create policy "messages_select_own" on public.chat_messages
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "messages_insert_own" on public.chat_messages;
create policy "messages_insert_own" on public.chat_messages
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.chat_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

drop policy if exists "messages_delete_own" on public.chat_messages;
create policy "messages_delete_own" on public.chat_messages
  for delete to authenticated using ((select auth.uid()) = user_id);