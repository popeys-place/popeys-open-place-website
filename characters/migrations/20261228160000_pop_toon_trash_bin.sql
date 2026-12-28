-- Seven-day character recovery bin. Deleted toons retain their complete save_data.
alter table public.toons
  add column if not exists deleted_at timestamptz,
  add column if not exists purge_at timestamptz;

-- Deleted rows no longer occupy a character slot or reserve their character name.
alter table public.toons drop constraint if exists toons_user_game_slot_key;
create unique index toons_user_game_slot_active_key
  on public.toons(user_id, game_type, slot_number)
  where deleted_at is null;
drop index if exists public.toons_toon_name_unique_ci;
create unique index toons_toon_name_unique_ci
  on public.toons(lower(trim(toon_name)))
  where toon_name is not null and deleted_at is null;

create table if not exists public.pop_toon_restore_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  restore_day date not null,
  toon_id uuid not null,
  restored_at timestamptz not null default now(),
  primary key (user_id, restore_day)
);
alter table public.pop_toon_restore_log enable row level security;
revoke all on public.pop_toon_restore_log from anon, authenticated;

create or replace function public.purge_expired_pop_toons()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare v_count integer;
begin
  delete from public.toons where purge_at is not null and purge_at <= now();
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
revoke all on function public.purge_expired_pop_toons() from public, anon, authenticated;
grant execute on function public.purge_expired_pop_toons() to postgres;

create or replace function public.delete_pop_toon(p_toon_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_purge timestamptz;
begin
  if v_user is null then raise exception 'Sign in to delete a character.'; end if;
  perform public.purge_expired_pop_toons();
  update public.toons
     set deleted_at = now(), purge_at = now() + interval '7 days'
   where id = p_toon_id and user_id = v_user and deleted_at is null
  returning purge_at into v_purge;
  if v_purge is null then raise exception 'Character not found or already in the Trash Bin.'; end if;
  return v_purge;
end;
$$;
revoke all on function public.delete_pop_toon(uuid) from public;
grant execute on function public.delete_pop_toon(uuid) to authenticated;

create or replace function public.list_pop_toon_trash(p_game_type text)
returns table(id uuid, game_type text, toon_name text, character_role text, level integer, xp integer, current_xp integer, save_data jsonb, deleted_at timestamptz, purge_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.purge_expired_pop_toons();
  if auth.uid() is null then raise exception 'Sign in to view the Trash Bin.'; end if;
  if p_game_type not in ('2d','3d') then raise exception 'Invalid game edition.'; end if;
  return query
    select t.id,t.game_type,t.toon_name,t.character_role,t.level,t.xp,t.current_xp,t.save_data,t.deleted_at,t.purge_at
    from public.toons t
    where t.user_id=auth.uid() and t.game_type=p_game_type
      and t.deleted_at is not null and t.purge_at > now()
    order by t.deleted_at desc;
end;
$$;
revoke all on function public.list_pop_toon_trash(text) from public;
grant execute on function public.list_pop_toon_trash(text) to authenticated;

create or replace function public.restore_pop_toon(p_toon_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_toon public.toons%rowtype;
  v_slot integer;
  v_day date := (now() at time zone 'UTC')::date;
begin
  if v_user is null then raise exception 'Sign in to restore a character.'; end if;
  perform public.purge_expired_pop_toons();
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text || ':restore',0));
  if exists(select 1 from public.pop_toon_restore_log l where l.user_id=v_user and l.restore_day=v_day) then
    raise exception 'You can restore one character per account per day. Try again tomorrow.';
  end if;
  select * into v_toon from public.toons
   where id=p_toon_id and user_id=v_user and deleted_at is not null and purge_at > now()
   for update;
  if not found then raise exception 'This character is no longer available to restore.'; end if;
  select s.slot_number into v_slot
    from generate_series(1,5) s(slot_number)
   where not exists(select 1 from public.toons t where t.user_id=v_user and t.game_type=v_toon.game_type and t.slot_number=s.slot_number and t.deleted_at is null)
   order by s.slot_number limit 1;
  if v_slot is null then raise exception 'All five character slots are full. Make room before restoring.'; end if;
  insert into public.pop_toon_restore_log(user_id,restore_day,toon_id) values(v_user,v_day,p_toon_id);
  update public.toons set deleted_at=null,purge_at=null,slot_number=v_slot
   where id=p_toon_id and user_id=v_user;
  return p_toon_id;
end;
$$;
revoke all on function public.restore_pop_toon(uuid) from public;
grant execute on function public.restore_pop_toon(uuid) to authenticated;

-- The existing list/create RPCs are updated by the application migration so deleted
-- records do not appear in the active roster or occupy available slots.

create or replace function public.list_pop_toons(p_game_type text)
returns table(id uuid, game_type text, slot_number integer, toon_name text, character_role text, level integer, xp integer, current_xp integer, save_data jsonb, updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $function$
begin
  perform public.purge_expired_pop_toons();
  return query
  select t.id,t.game_type,t.slot_number,t.toon_name,t.character_role,
         t.level,t.xp,t.current_xp,t.save_data,t.updated_at
  from public.toons t
  where auth.uid() is not null
    and t.user_id=auth.uid()
    and t.game_type=p_game_type
    and t.deleted_at is null
  order by t.slot_number;
end;
$function$;
revoke all on function public.list_pop_toons(text) from public;
grant execute on function public.list_pop_toons(text) to authenticated;
