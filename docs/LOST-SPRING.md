# The Lost Spring

A team game for 3 to 6 friends, about 30 to 40 minutes, on one phone. It is the second game in The Long Table, next to The Last Order. Everyone is on the same side. There is no paper, no pens and no hidden roles. It is also played in Najdi Saudi Arabic (العين المفقودة). The Arabic is a separate script of the same game, not a word-for-word translation: the stops, chances and supply numbers are the same, and the words, jokes and campfire questions are rewritten for a table of Saudi friends (src/expedition/ar.ts). It has not been read by a native Najdi speaker yet.

Files: `src/expedition/content.ts` (all the words and numbers), `engine.ts` (dice, supplies, endings), `Expedition.tsx` and `expedition.css` (the screens), `expedition.test.ts` (tests, including a 3,000-game balance run). The browser test is `tests/lost-spring-browser.ts`. There are no network calls and no AI. All content is local.

## The rules in plain language

1. The village well is dry. The team crosses the desert to find a hidden spring.
2. Pick 3 to 6 players. The phone goes in the middle of the table.
3. The game deals six roles: Guide, Medic, Scout, Cook, Trader and Fixer. All six are always in the game. With fewer than six players, some players hold two roles. Each role has one skill that can be used **one time** in the whole game.
4. The team starts with three supplies: **Water, Food and Hope**. Each starts at 6. Each can go up to 10.
5. The trip has **8 stops**: the start, six events drawn at random, and the last dune. After stops 3 and 6 the team sits at a **campfire**. Everyone answers the same question, one by one, and Hope goes up by 1.
6. At each event, the player who holds the event's lead role reads the story out loud. The team talks, then chooses one of three options.
7. After the last dune, or as soon as any supply reaches 0, the trip ends.

## How events work

Every event after the start has three options:

* **One safe option.** It always works. It gives a small result, so the total change is between -2 and +2.
* **Two risky options.** Each one is a dice roll. The base chance is 45% or 50% (the card shows "Risky" or "50-50"). If it works, the team gains something. If it fails, the team loses 3 or more points across the supplies.
* **Each risky option names a role skill.** If the team spends that role's skill (one time only), the chance becomes **85%**. The two risky options in an event use different roles, so the team has to choose where to spend skills.

The start event has three safe options. The last dune is a normal event.

## How to add a new event

Add an object to the `events` array in `src/expedition/content.ts`. It needs:

* a short unique `id` and a `title`;
* a `lead` role, the role whose player reads it out loud;
* a short `story`;
* **one safe option**, made with `safe(label, text, delta)`;
* **two risky options**, made with `risk(label, chance, skillRole, goodOutcome, badOutcome)`, each with a **different skill role**;
* supply changes (deltas) between **-4 and +3** for water, food and hope.

Keep the words simple: short sentences (26 words or fewer), no dashes, no hard words. A test checks this.

Then run the tests:

```bash
npm test
```

Two tests matter most. The first checks every event is complete: one safe option, two risky options with different skills, deltas in range, a good result that helps and a bad result that hurts. The second is the balance test, which plays 3,000 games with a careful team and 3,000 with a random team. A careful team must win at least 85% and at most 99%. A random team must win 25% to 72%. If a new event breaks balance, **change its deltas, not the test thresholds**.

## The endings

When the trip ends, the game adds up the three supplies.

| Ending | When |
| --- | --- |
| Hero | Total is 19 or more |
| Well | Total is 13 to 18 |
| Close | Total is 12 or less |
| Turned back | Any supply is at 0 (this beats the other three) |

## Saving, leaving and replays

* The game saves itself after every tap in `localStorage` under `pc-expedition`. If the page reloads mid-game, it opens on the same screen. If storage is blocked, the game still runs in memory (it just cannot resume after a reload).
* The **Leave** button asks nothing and keeps the saved game. Opening the game again resumes it. To stop a game on purpose, tap **Team**, then **Start a new game**, then tap again to confirm. A finished game is cleared when the team taps **Play again**.
* `pc-expedition-seen` remembers the last events played, never more than 14, so a group sees fresh events first.
* Café guests can play it when the café has switched it on. A start is counted in the café's report when the game is opened.

## Not yet tested

Not tested with a real group, on a real café table, or on a range of real phones. The balance numbers come from simulated teams. The Arabic card text needs a native review, and the game has no Arabic content yet.
