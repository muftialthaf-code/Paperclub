/**
 * The Last Order, case 1: "The Cold Shoulder".
 * One phone is the Game Master. Players talk; the phone reads, times and reveals.
 * Fair-play rules for this case:
 *  - Saud is always in the cast and is always the culprit.
 *  - Public clues alone point at "inside the building" and "someone who knows the back corridor".
 *  - At least one of Rayan, Khalid or Maha is always in the cast (two at 3 players), so a player always holds a fact that breaks Saud's story.
 *  - Every other player's secret is innocent but makes them look guilty.
 */
export type CharacterId = 'saud' | 'rayan' | 'noura' | 'khalid' | 'maha' | 'hessa';
export type Character = {
  id: CharacterId;
  name: string;
  role: string;
  /** Shown to everyone on the cast list. */
  blurb: string;
  /** What this character says they were doing from 10:00 to 10:15. Read aloud in the introductions. */
  story: string;
  /** Private: something this character saw or heard that matters. */
  know: string;
  /** Private: the secret this character is hiding. Revealed at the end. */
  hiding: string;
  /** Private: what this player is trying to do. */
  goal: string;
  /** Shown to the table when this character is not played. */
  absent: string;
};
export const CASE_TITLE = 'The Last Order';
export const CASE_NAME = 'Case 1 · The Cold Shoulder';
export const CASE_SETTING = 'The Corner Café · Thursday, 10:40 pm';

export const characters: Record<CharacterId, Character> = {
  saud: {
    id: 'saud', name: 'Saud', role: 'The supplier', blurb: 'Delivers the beans and milk. Came to get an invoice signed.',
    story: 'I sat at table two answering emails, waiting for Nasser to sign my invoice. I never left my seat, except for the toilets at the front.',
    know: 'YOU DID IT. Secretly you also supply Brew Haus, the rival café. They promised you an exclusive contract if you brought them the Corner Café’s famous karak recipe. At 9:30 Nasser told you he was dropping you as his supplier. At 10:12 you slipped into the back corridor (you told Khalid you were looking for the toilets). At 10:15 you switched off the breaker. When Nasser came to check, you shoved him into the walk-in cold room and dropped the outside latch. You took the notebook from his open safe. You dropped a torn Brew Haus sample sachet by the breaker without noticing, and hurried back to table two.',
    hiding: 'You are the culprit. You cut the power, shut Nasser in the cold room and took the recipe notebook for Brew Haus.',
    goal: 'Stay unnamed. Steer suspicion to others, but do not lie about things the whole table can see. Your story is: you never left table two.',
    absent: ''
  },
  rayan: {
    id: 'rayan', name: 'Rayan', role: 'The barista', blurb: 'Made the last round of drinks. Knows every regular’s order.',
    story: 'I was on the coffee machine all night. Twelve orders in a row.',
    know: 'During the blackout you saw a phone torch moving in the back corridor, heading away from the office towards the seating area. You did not see who held it.',
    hiding: 'At 10:25 you slipped out of the back door for five minutes. You were on a job interview call with Brew Haus, the rival café.',
    goal: 'Help find the culprit, but keep the interview secret unless it is the only way to clear your name.',
    absent: 'Rayan the barista finished his shift at 10:00 and left before the doors were locked.'
  },
  noura: {
    id: 'noura', name: 'Noura', role: 'The pastry chef', blurb: 'Bakes the cheesecakes. Hardly ever leaves the kitchen.',
    story: 'I was in the kitchen boxing up tomorrow’s pastries.',
    know: 'At about 10:30 you heard a slow, dull knocking from the kitchen side. You assumed it was the cold room compressor. When you walked past, you noticed the cold room’s outside latch was dropped, and it is never left down.',
    hiding: 'Last month you photographed the recipe notebook’s karak page for your sister’s wedding. The photo is still on your phone.',
    goal: 'Do not let the table search anyone’s phone. Reveal the photo only if you are cornered.',
    absent: 'Noura the pastry chef was off tonight; her kitchen is closed.'
  },
  khalid: {
    id: 'khalid', name: 'Khalid', role: 'The delivery driver', blurb: 'Here to collect a delivery order. Knows the back door well.',
    story: 'I arrived at 10:10 through the back door to collect a delivery order.',
    know: 'At 10:12, in the back corridor, you passed Saud heading towards the office. He said, “Just looking for the toilets.” The toilets are at the front of the café.',
    hiding: 'You really did come in at 10:10, but you had been asleep in your van behind the café since 9:30, and you still clocked that time as deliveries.',
    goal: 'Avoid questions about where you were before 10:10. Say what you saw in the corridor only when it helps.',
    absent: 'Khalid the driver was not on shift tonight; another driver covers.'
  },
  maha: {
    id: 'maha', name: 'Maha', role: 'The regular at table four', blurb: 'Here every Thursday. Always orders the cheesecake.',
    story: 'I was at table four, typing notes about my cheesecake.',
    know: 'Table two is in your line of sight. At 10:10 Saud’s chair was empty and his laptop closed, and he was not back when the lights went out. Earlier, at 9:30, you overheard Nasser tell him he was dropping him as supplier. Saud said, “You’ll regret that.”',
    hiding: 'You are “Cardamom Queen”, the food blogger whose harsh reviews of this café Nasser hates. You also carry Brew Haus sample sachets from a tasting last week.',
    goal: 'Do not be outed as the blogger. Share what you saw about table two when the time is right.',
    absent: 'Maha, the regular at table four, is not here tonight.'
  },
  hessa: {
    id: 'hessa', name: 'Hessa', role: 'The cashier', blurb: 'Runs the till and the opening hours. Nasser’s right hand.',
    story: 'I was at the till, closing up the day’s sales.',
    know: 'At 10:14 Nasser stopped by the till and said, “The lights are flickering. I’ll check the breaker in the back corridor, then take the tray in.” That is the last time you saw him.',
    hiding: 'You left the till unattended from about 10:05 to 10:15 to take a long call from your mother.',
    goal: 'Do not admit you left the till. Tell the table what Nasser said when you think it will not cost you.',
    absent: 'Hessa the cashier is off tonight; the till is locked.'
  }
};
export const characterIds = Object.keys(characters) as CharacterId[];
/** The culprit is always present. At least one of these is always present too, so someone can break Saud’s story. */
export const CULPRIT: CharacterId = 'saud';
export const WITNESSES: CharacterId[] = ['rayan', 'khalid', 'maha'];

export type Clue = { id: string; round: 1 | 2 | 3; text: string };
export const clues: Clue[] = [
  { id: 'coat', round: 1, text: 'Nasser’s coat is still on its hook and his car is still in the car park.' },
  { id: 'doors', round: 1, text: 'Both doors were locked at 10:30. Nobody has left the building since.' },
  { id: 'safe', round: 1, text: 'The office safe is open and was not forced. The recipe notebook is gone.' },
  { id: 'tray', round: 1, text: 'A tray of karak sits on the desk, stone cold, untouched.' },
  { id: 'lights', round: 2, text: 'The lights went out from 10:15 to 10:17. The breaker in the back corridor was switched off by hand, and back on again.' },
  { id: 'coldlog', round: 2, text: 'The cold-room door log shows it opened at 10:16 and closed at 10:17. It has not opened since.' },
  { id: 'latch', round: 2, text: 'The walk-in cold room has a heavy latch on the outside, and no handle on the inside.' },
  { id: 'sachet', round: 3, text: 'A torn sachet marked “BH BLEND” lies on the floor of the back corridor, next to the breaker.' },
  { id: 'backdoor', round: 3, text: 'The back-door log shows it opened at 10:10 (coming in) and at 10:25 (going out).' },
  { id: 'police', round: 3, text: 'The police are on their way. The back of the café is taped off until they arrive. You get one tip-off: where to look, and who to arrest.' }
];
export const cluesForRound = (round: number) => clues.filter(c => c.round === round);

export const BRIEFING = 'It is 10:40 on a Thursday night at the Corner Café. Last orders were called at ten. The doors are locked. But the owner, Nasser, has vanished. His coat hangs on its hook. His car is still outside. His phone is ringing behind the till. In the back office the safe stands open, and the café’s famous recipe notebook is gone. Everyone in this room was here tonight. One of you knows exactly what happened.';

export const WHERE_OPTIONS = ['The office', 'The kitchen', 'The walk-in cold room', 'The roof', 'The car park'];
export const WHERE_ANSWER = 'The walk-in cold room';

export const TRUTH = [
  'Saud has been secretly supplying the rival café, Brew Haus. They promised him an exclusive contract if he brought them the Corner Café’s karak recipe. At 9:30 Nasser told him he was dropping him as supplier.',
  'At 10:12 Saud slipped into the back corridor, telling Khalid he was “looking for the toilets”. At 10:15 he switched off the breaker. Nasser, who had left the safe open to carry a tray, came to check the lights.',
  'Saud shoved Nasser into the walk-in cold room and dropped the latch. He took the recipe notebook from the open safe, dropped a Brew Haus sachet without noticing, and hurried back to table two.',
  'The police opened the cold room at 11:05. Nasser was cold, cross, and completely fine. The karak was not.'
];
