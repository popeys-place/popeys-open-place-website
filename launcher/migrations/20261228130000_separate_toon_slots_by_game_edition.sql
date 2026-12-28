-- Give each POP edition its own five character slots per account.
-- Previously the unique constraint covered user_id + slot_number only,
-- preventing a POP2D and POP3D toon from both using slot 1.
ALTER TABLE public.toons
  DROP CONSTRAINT IF EXISTS toons_user_id_slot_number_key;

ALTER TABLE public.toons
  ADD CONSTRAINT toons_user_game_slot_key
  UNIQUE (user_id, game_type, slot_number);
