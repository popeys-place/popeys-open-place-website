-- Separate character ownership by game edition.
-- Existing rows and future POP2D toon creation default to 2D.
ALTER TABLE public.toons
  ADD COLUMN IF NOT EXISTS game_type text NOT NULL DEFAULT '2d';

ALTER TABLE public.toons
  DROP CONSTRAINT IF EXISTS toons_game_type_check;

ALTER TABLE public.toons
  ADD CONSTRAINT toons_game_type_check
  CHECK (game_type IN ('2d', '3d'));

COMMENT ON COLUMN public.toons.game_type IS
  'Separates POP2D and POP3D characters. A toon can only be loaded by its matching game edition.';
