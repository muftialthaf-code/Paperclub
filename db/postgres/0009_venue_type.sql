-- What kind of business an account is (café, restaurant, salon, other). Existing accounts are cafés.
ALTER TABLE businesses ADD COLUMN venue_type TEXT NOT NULL DEFAULT 'cafe' CHECK(venue_type IN ('cafe','restaurant','salon','other'));
