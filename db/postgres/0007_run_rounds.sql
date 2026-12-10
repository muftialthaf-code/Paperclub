-- Pilot measurement: how many rounds a game run reached. No personal data, no player names or scores.
ALTER TABLE venue_game_runs ADD COLUMN IF NOT EXISTS rounds INTEGER NOT NULL DEFAULT 0;
