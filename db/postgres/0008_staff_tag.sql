-- One staff tap tag per venue. The tag (an NFC sticker or a QR code kept behind the counter) holds only a random token.
-- Opening its link shows the day's code to whoever holds the tag, with no login. A replaced tag stops working at once.
CREATE TABLE venue_staff_tags (
 id TEXT PRIMARY KEY,
 public_token TEXT NOT NULL UNIQUE,
 location_id TEXT NOT NULL REFERENCES venue_locations(id),
 business_id TEXT NOT NULL REFERENCES businesses(id),
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','disabled','replaced')),
 created_by TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX venue_staff_tag_one_live_idx ON venue_staff_tags(location_id) WHERE status<>'replaced';
CREATE TABLE venue_staff_tag_opens (
 tag_id TEXT NOT NULL REFERENCES venue_staff_tags(id),
 day DATE NOT NULL,
 opens INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(tag_id,day)
);
