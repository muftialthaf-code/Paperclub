/**
 * The Last Order, case 1: "The Missing Owner" at the Corner Café.
 * Same café, same six people, same night. Each game uses one of ten variants (see variants.ts):
 * a different person did it, for a different reason, and hid Nasser in a different place.
 *
 * Writing rules for every word in this file and in variants.ts:
 *  - Simple English. Short sentences. No slang and no jargon.
 *  - Say "power box", "phone light", "lock", "parking lot", "cash desk", "packet", "bill".
 */
export type CharacterId = 'saud' | 'rayan' | 'noura' | 'khalid' | 'maha' | 'hessa';
export type Character = {
  id: CharacterId;
  name: string;
  role: string;
  /** Shown to everyone on the who-is-who list. */
  blurb: string;
  /** What this person says they did from 10:00 to 10:15. It is true unless they are the one who did it. */
  story: string;
  /** A small secret. Not about the crime, but it makes this person look bad. Shown at the end. */
  secret: string;
  /** A small fact this person knows when the variant gives them nothing special. True in every variant. */
  base: string;
  /** What this player tries to do when they are not the one who did it. */
  goal: string;
  /** Shown when this character is not played. */
  absent: string;
};
export const CASE_TITLE = 'The Last Order';
export const CASE_NAME = 'Case 1 · The Missing Owner';

const enCharacters: Record<CharacterId, Character> = {
  saud: {
    id: 'saud', name: 'Saud', role: 'The supplier', blurb: 'Brings the coffee and milk. Came to get a bill signed.',
    story: 'I sat at table two and read my emails. I waited for Nasser to sign my bill.',
    secret: 'You also sell coffee to Brew Haus, the café down the road. You never told Nasser.',
    base: 'Nasser looked very tired tonight. He kept looking at his watch.',
    goal: 'Help find who did it. Try to keep your Brew Haus secret.',
    absent: 'Saud, the supplier, is not here tonight.'
  },
  rayan: {
    id: 'rayan', name: 'Rayan', role: 'The barista', blurb: 'Makes the drinks. Knows what every regular likes.',
    story: 'I was at the coffee machine all night. I made twelve drinks in a row.',
    secret: 'At 10:25 you went out of the back door for five minutes. You were on a phone call for a job at Brew Haus, the café down the road.',
    base: 'At 9:45 you saw Nasser put the recipe notebook in the safe.',
    goal: 'Help find who did it. Keep your job call secret, unless you have to tell it.',
    absent: 'Rayan, the barista, is not here tonight.'
  },
  noura: {
    id: 'noura', name: 'Noura', role: 'The pastry chef', blurb: 'Bakes the cheesecakes. Almost never leaves the kitchen.',
    story: 'I was in the kitchen. I was packing pastries for tomorrow.',
    secret: 'Last month you took a photo of one page of the recipe notebook for your sister’s wedding cake. The photo is still on your phone.',
    base: 'The safe code is the day the café opened. It is on the plaque by the front door. Anyone can read it.',
    goal: 'Help find who did it. Do not let anyone look at your phone.',
    absent: 'Noura, the pastry chef, is not here tonight.'
  },
  khalid: {
    id: 'khalid', name: 'Khalid', role: 'The delivery driver', blurb: 'Came to pick up a delivery order. Knows the back door well.',
    story: 'I came in through the back door at 10:10 to get my delivery order. Then I waited at the front.',
    secret: 'You were asleep in your van from 9:30 to 10:10. You still wrote that time down as work.',
    base: 'When you came in at 10:10, you saw Nasser’s car in the parking lot.',
    goal: 'Help find who did it. Do not say where you were before 10:10.',
    absent: 'Khalid, the driver, is not here tonight.'
  },
  maha: {
    id: 'maha', name: 'Maha', role: 'The regular at table four', blurb: 'Comes every Thursday. Always orders the cheesecake.',
    story: 'I was at table four. I was typing notes about my cheesecake.',
    secret: 'You are “Cardamom Queen”, a food blogger. Nasser hates your reviews. You also have Brew Haus coffee packets in your bag from a tasting.',
    base: 'At 10:00 you saw Nasser carry a tray of karak to his office.',
    goal: 'Help find who did it. Do not tell anyone you are the blogger.',
    absent: 'Maha, the regular, is not here tonight.'
  },
  hessa: {
    id: 'hessa', name: 'Hessa', role: 'The cashier', blurb: 'Works at the cash desk. Nasser’s right hand.',
    story: 'I was at the cash desk. I was closing the sales for the day.',
    secret: 'You were not really closing the sales. You were looking at job ads on your phone.',
    base: 'At 10:00 Nasser told you he would stay late to count the money. He seemed happy.',
    goal: 'Help find who did it. Do not say that you were looking at job ads.',
    absent: 'Hessa, the cashier, is not here tonight.'
  }
};
export const characterIds = Object.keys(enCharacters) as CharacterId[];
export const CULPRIT_GOAL = 'Do not get caught. Blame someone else, but do not lie about the clues that everyone can see.';

export type Clue = { id: string; round: 1 | 2 | 3; text: string };
/** Clues that are the same in every variant. */
export const commonClues: Clue[] = [
  { id: 'coat', round: 1, text: 'Nasser’s coat is still on its hook. His car is still in the parking lot.' },
  { id: 'doors', round: 1, text: 'Both doors were locked at 10:30. Nobody has left since then.' },
  { id: 'safe', round: 1, text: 'The safe in the office is open. Nobody broke it. The recipe notebook is gone.' },
  { id: 'tray', round: 1, text: 'A tray of karak is on the desk. It is cold. Nobody drank it.' },
  { id: 'lights', round: 2, text: 'The lights went out from 10:15 to 10:17. Someone turned off the power box in the back corridor by hand.' },
  { id: 'said', round: 2, text: 'At 10:14 Nasser said he would go and check the lights in the back corridor. A worker heard him.' },
  { id: 'backdoor', round: 3, text: 'The back door opened at 10:10 (someone came in) and at 10:25 (someone went out).' },
  { id: 'police', round: 3, text: 'The police are coming. They will check one place and arrest one person. You must choose where to look and who to arrest.' }
];

export type PlaceId = 'cold' | 'store' | 'roof' | 'toilet' | 'pantry' | 'van';
const enPlaces: Record<PlaceId, string> = {
  cold: 'The cold room', store: 'The storeroom', roof: 'The roof', toilet: 'The staff toilet', pantry: 'The kitchen pantry', van: 'The delivery van'
};
export const placeIds = Object.keys(enPlaces) as PlaceId[];
/** For sentences like "Nasser was in the cold room" or "on the roof". */
const enPlaceIn: Record<PlaceId, string> = {
  cold: 'in the cold room', store: 'in the storeroom', roof: 'on the roof', toilet: 'in the staff toilet', pantry: 'in the kitchen pantry', van: 'in the delivery van'
};

export const BRIEFING = 'It is 10:40 at night at the Corner Café. The owner, Nasser, has disappeared. His coat is on the hook. His car is in the parking lot. His phone is ringing at the cash desk. The safe in his office is open, and the secret recipe notebook is gone. Everyone here was in the café tonight. One of you knows what happened.';

export type Variant = {
  id: string;
  culprit: CharacterId;
  where: PlaceId;
  /** Secret card for the one who did it: what they did, step by step. */
  crime: string;
  /** Shown at the end for the one who did it. */
  crimeHiding: string;
  /** Public clues for round 2 (two) and round 3 (one). */
  r2: [string, string];
  r3: string;
  /** Secret facts that prove the culprit's story is false. At least one of these players is always in the game. */
  witnesses: [CharacterId, CharacterId, CharacterId];
  know: Partial<Record<CharacterId, string>>;
  /** A private note given before round 2 and round 3. */
  whisper2: { to: CharacterId; text: string };
  whisper3: { to: CharacterId; text: string };
  /** Three short paragraphs shown at the end. */
  truth: [string, string, string];
  /** One sentence if the table picks the wrong person. */
  escape: string;
};


/* ---------- Language ----------
 * The English above is the source of the facts. The Arabic is written separately for the table (see ar.ts), so every
 * text is read through these helpers and follows the language that is on. */
import{localized}from'./localized';
import{isArabic}from'../i18n/locale';
import{arCharacters,arPlaces,arPlaceIn,arCommonClues,AR_BRIEFING,AR_CASE_NAME,AR_CASE_TITLE,arCulpritGoal}from'./ar';
export const characters = localized(enCharacters, Object.fromEntries(characterIds.map(id => [id, { ...enCharacters[id], ...arCharacters[id] }])) as Record<CharacterId, Character>);
export const PLACES = localized(enPlaces, arPlaces);
export const PLACE_IN = localized(enPlaceIn, arPlaceIn);
/** Both languages, so a saved choice still counts after the language is switched. */
export const PLACES_EN = enPlaces, PLACES_AR = arPlaces;
export const caseTitle = () => (isArabic() ? AR_CASE_TITLE : CASE_TITLE);
export const caseName = () => (isArabic() ? AR_CASE_NAME : CASE_NAME);
export const briefing = () => (isArabic() ? AR_BRIEFING : BRIEFING);
export const GENDER_OF: Record<CharacterId, 'm' | 'f'> = { saud: 'm', rayan: 'm', khalid: 'm', noura: 'f', maha: 'f', hessa: 'f' };
export const culpritGoal = (id: CharacterId) => (isArabic() ? arCulpritGoal(GENDER_OF[id] === 'f') : CULPRIT_GOAL);
export const commonCluesNow = (): Clue[] => (isArabic() ? commonClues.map(c => ({ ...c, text: arCommonClues[c.id] ?? c.text })) : commonClues);
