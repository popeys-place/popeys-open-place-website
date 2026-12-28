-- POP2D Character List customisation. This file is reviewed in PR #2 only;
-- it is not applied to the live Supabase project by this commit.
alter table public.toons
  drop constraint if exists toons_character_role_check;

alter table public.toons
  add constraint toons_character_role_check
  check (character_role = any (array['Beginner'::text, 'no_one'::text, 'tank'::text, 'healer'::text, 'dps'::text]));

-- Disable the legacy two-argument endpoint so clients cannot bypass the
-- customisation flow and create a default Beginner toon. Keep owner access.
revoke all on function public.create_pop_toon(text, text) from public, anon, authenticated;
grant execute on function public.create_pop_toon(text, text) to postgres;

create or replace function public.create_pop_toon(
  p_game_type text,
  p_toon_name text,
  p_gender text,
  p_hair_colour text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_name text := btrim(p_toon_name);
  v_gender text := initcap(btrim(p_gender));
  v_hair text := initcap(btrim(p_hair_colour));
  v_slot integer;
  v_toon_id uuid;
  v_save jsonb;
begin
  if v_user_id is null then
    raise exception 'You must be signed in to create a character.';
  end if;
  if p_game_type is distinct from '2d' then
    raise exception 'This customisation format is currently supported for POP2D only.';
  end if;
  if v_name is null or char_length(v_name) < 3 or char_length(v_name) > 16 then
    raise exception 'Character names must be 3–16 characters.';
  end if;
  if v_gender is null or v_gender not in ('Male', 'Female') then
    raise exception 'Choose a valid character gender.';
  end if;
  if v_hair is null or v_hair not in ('Black', 'Brown', 'Blonde', 'Red', 'White') then
    raise exception 'Choose a valid hair colour.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text || ':2d', 0)
  );

  select candidate.slot_number
    into v_slot
    from generate_series(1, 5) as candidate(slot_number)
   where not exists (
     select 1
       from public.toons t
      where t.user_id = v_user_id
        and t.game_type = '2d'
        and t.slot_number = candidate.slot_number
        and t.deleted_at is null
   )
   order by candidate.slot_number
   limit 1;

  if v_slot is null then
    raise exception 'All five POP2D character slots are in use.';
  end if;

  v_save := jsonb_build_object(
    'save_version', 1,
    'character_created', true,
    'character_name', v_name,
    'character_gender', v_gender,
    'character_hair_colour', v_hair
  );

  insert into public.toons (
    user_id, game_type, slot_number, toon_name, character_role,
    gender, appearance, level, xp, current_xp, save_data
  ) values (
    v_user_id, '2d', v_slot, v_name, 'no_one',
    lower(v_gender), lower(v_gender) || '_' || lower(v_hair),
    1, 0, 0, v_save
  )
  returning id into v_toon_id;

  return v_toon_id;
end;
$$;

revoke all on function public.create_pop_toon(text, text, text, text) from public;
grant execute on function public.create_pop_toon(text, text, text, text) to authenticated;
