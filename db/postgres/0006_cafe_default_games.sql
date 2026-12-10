-- Venues still on one of the earlier untouched default game lists move to the café default list
-- (Table Vote first; Take a Side merged into Hot Takes). Venues with any other list are unchanged.
DO $$
DECLARE
 legacy jsonb[] := ARRAY[
  '["np-association","np-convince","np-countdown","np-opposite","np-rapid","np-scenario","np-side","np-story60","np-topics","np-truths","np-yesno"]'::jsonb,
  '["five","np-association","np-countdown","np-opposite","np-rapid","np-scenario","np-side","np-topics","np-truths","np-yesno","rather"]'::jsonb,
  '["five","np-association","np-countdown","np-hottakes","np-likely","np-opposite","np-rapid","np-scenario","np-side","np-topics","np-truths","np-yesno","rather"]'::jsonb,
  '["five","np-association","np-countdown","np-hottakes","np-likely","np-opposite","np-rapid","np-scenario","np-side","np-topics","np-truths","np-yesno","rather","vote"]'::jsonb];
 fresh jsonb := '["vote","np-likely","rather","five","np-hottakes","np-yesno","np-truths","np-countdown","np-topics","np-rapid","np-opposite","np-association","np-scenario"]'::jsonb;
BEGIN
 UPDATE venue_locations SET
  draft = jsonb_set(draft,'{games}',fresh),
  published = CASE WHEN published IS NOT NULL AND (SELECT jsonb_agg(g ORDER BY g) FROM jsonb_array_elements_text(published->'games') g) = ANY(legacy) THEN jsonb_set(published,'{games}',fresh) ELSE published END,
  revision = revision + 1
 WHERE (SELECT jsonb_agg(g ORDER BY g) FROM jsonb_array_elements_text(draft->'games') g) = ANY(legacy);
 UPDATE venue_locations SET published = jsonb_set(published,'{games}',fresh), revision = revision + 1
 WHERE published IS NOT NULL AND (SELECT jsonb_agg(g ORDER BY g) FROM jsonb_array_elements_text(published->'games') g) = ANY(legacy);
END $$;
