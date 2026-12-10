# PaperClub game review for cafés (B2B)

Written by the lead game designer, December 2026. It covers all 27 games in the registry and is judged for one setting only: a table of 2 to 8 people in a café, sharing one phone (or several in Table Vote), with drinks and food coming and going, background noise, and 15 to 60 minutes to fill. The guests may be a family or a group of friends.

How the games were reviewed: I read the registry (`src/engine.ts`, `src/noPropsCatalog.ts`), the café default list (`src/business/cafePicks.ts`), Table Vote (`src/business/TableVote.tsx`) and the content counts (`docs/CONTENT-LIBRARIES.md`), and I pulled real prompts from each bank. The games were not playtested in a café, so these are predictions to check in a pilot.

## The café test

Five questions decide whether a game works in a café:

1. **Setup in under 30 seconds.** Can a table start without reading rules?
2. **No props.** Pens and paper are friction unless the café hands them out.
3. **Fits around service.** Can the table stop for the food and pick up again?
4. **Works for adults on their own.** Groups of friends must enjoy it without children there.
5. **Gets laughs, not just thinking.** A café is a social space; quiet puzzle games lose to phones.

Scores below are 1 to 5. **Usage** means how likely a table is to pick the game and finish a round. **Fun** means how much a typical table enjoys it.

## Summary

| Tier | Game | Usage | Fun | Verdict |
|---|---|---|---|---|
| **Lead with these** | Table Vote | 5 | 5 | The flagship. Make it the hero. |
| | Most Likely To | 5 | 5 | Best friends-group game; content is far too thin |
| | Would You Rather? | 5 | 4 | Reliable anchor for every audience |
| | The 5-Second Challenge | 5 | 4 | Proven format, loud and funny |
| | Hot Takes | 4 | 4 | Strong with friends; needs more and spicier takes |
| | Don't Say Yes or No | 4 | 4 | Great mechanic; prompts too samey |
| | Two Truths and a Lie | 4 | 4 | Works with no help; the app adds little |
| **Solid supporting** | Speed Drawing | 4 | 4 | Best paper game, if the café gives out paper |
| | Categories Countdown | 4 | 3 | Fine but overlaps with 5-Second |
| | Rapid Fire | 3 | 3 | Prompts are dry |
| | Take a Side | 3 | 3 | Same bank as WYR; overlaps with Hot Takes |
| | Scattergories | 3 | 4 | Fun but needs paper and 10 minutes of quiet |
| | The Impossible Drawing | 3 | 4 | Funny; paper needed |
| | Doodle Detective | 3 | 3 | Needs 3+ players and paper |
| **Niche / family only** | Word Association | 3 | 2 | Fine as a filler |
| | Table Topics | 2 | 2 | Feels like a public-speaking class |
| | Convince Us | 2 | 3 | Generated prompts read like homework |
| | What Would You Do? | 2 | 2 | Mad-lib template scenarios, little humour |
| | Story in 60 Seconds | 2 | 3 | Needs a confident speaker |
| | Opposite Answers | 2 | 3 | Good idea, arithmetic-heavy prompts |
| | Invent Something | 2 | 3 | Good for kids, paper needed |
| | Story Builders | 2 | 3 | Kids only, in practice |
| **Leave out of the café menu** | Word Ladder | 1 | 2 | A solo puzzle |
| | Anagram Race | 2 | 2 | One person solving, others waiting |
| | Secret Code | 1 | 2 | A worksheet, not a social game |
| | Paper Battleship | 1 | 3 | Two players, two grids, 20+ minutes |
| | Paper Escape Room | 2 | 4 | Good, but too long and too paper-heavy for a table |

The current default list (`CAFE_PICKS`) is mostly correct. My changes: add **Speed Drawing** for cafés that hand out paper, demote **Rapid Fire** and **Word Association**, and order the list by the scores above so Table Vote, Most Likely To and Would You Rather come first.

---

## Top tier: lead with these

### Table Vote (rooms on several phones)
**Usage 5 · Fun 5**

This is the most important thing in the product for B2B. Everyone joins on their own phone and votes privately, then the reveal shows the split. It solves the biggest problem a café has: one phone passed around excludes people, and guests are already holding their phones. It turns the phone into the controller instead of the distraction. The anonymous vote plus the reveal is what makes "Most Likely To" and "Would You Rather" land with friends, because it is the moment of "who voted for me?".

What works: the server accepts only the prompts we ship (nothing offensive can be typed in), there are three levels, and it supports 2 to 12 players.

To improve:
- **Only two modes** (WYR and Most Likely To). Add Hot Takes (agree/disagree slider), "Guess the majority" (score points for predicting the table's answer) and a menu poll ("Which dessert should the table share?"). The menu poll is a sales feature, not just a game.
- **A score layer.** Points for being in the majority, or for guessing who voted what, give friends groups a reason to play 15 rounds instead of 5.
- **Joining.** Joining by typing a room code is slower than a QR code shown on the host's screen. Show a QR code in the lobby.
- **Polling every 1.5 seconds** is fine for a pilot. Watch server load once a chain has many tables live.
- **Reveal moment.** Make the reveal theatrical: a short count-in and names appearing one by one. This is the laugh moment; it deserves polish.

### Most Likely To
**Usage 5 · Fun 5**

The best game for friends we have. No skill, no props, it is about the people at the table, and everyone plays at once. It also works for families (Easy is gentle and fun: "laugh at their own joke", "order dessert first").

The problem is **content volume: 40 / 40 / 38 prompts.** A group of friends gets through 40 in 15 to 20 minutes, and regulars will see repeats on their second visit. Every other game has hundreds or thousands; this, the most valuable one, has the fewest. Target **300+ per level**, hand-written (do not template these; templated humour falls flat). Also add a **cheeky level for adults** that is still clean ("most likely to text their ex" is out of bounds for the Saudi market, but "most likely to reply 'on my way' while still in bed" is fine). Medium has a few that could feel pointed at a real person ("never admit they are wrong", "argue about the bill"). That is the fun of the game, but a skip button must always be visible.

### Would You Rather?
**Usage 5 · Fun 4**

A universally understood format that works for every age, in both languages, and the content is deep (870 / 710 / 418). Easy prompts are fun ("pet dinosaur or pet dragon"). It also carries the café's menu items, which is a strong sales story.

To improve: Hard is **too philosophical and formulaic**. Many prompts follow "Have X but never Y / Have Y but never X" ("total honesty but never a sense of humour"). That is a seminar question, not a café question. Friends groups want funny, social and slightly uncomfortable dilemmas ("Always have to say what you are thinking, or never speak in a group chat again"). Add a "Friends" pool that sits between Medium and Hard in tone.

### The 5-Second Challenge
**Usage 5 · Fun 4**

A proven commercial format (the 5 Second Rule). Loud, fast, people stumble over words, everyone laughs. Rounds are short, so it fits around food arriving. Content is large and carries menu items.

To improve: nothing serious. Make sure the timer and buzzer are audible over café noise, and give the timer a big full-screen countdown so the whole table can see it from across the table.

### Hot Takes
**Usage 4 · Fun 4**

Good for friends, works for mixed families on Easy. Prompts are relevant and debatable ("Working remotely beats the office", "Phones should stay in pockets at dinner").

To improve: same problem as Most Likely To, **only 35 / 35 / 31 prompts**. It also overlaps with Take a Side. I would merge them: keep the name "Hot Takes" (better for adults), use Take a Side's mechanic for the "defend it" stage, and grow the bank to 300+ with more food, café, travel, sport and pop-culture takes that the Saudi market will argue about ("Kabsa is better the next day", "Pineapple belongs on pizza"). Food takes are also a natural place for the café's own menu items.

### Don't Say Yes or No
**Usage 4 · Fun 4**

A great party mechanic: a forbidden-word game where the asker tries to trap the player. It is genuinely funny when the asker is quick.

To improve: the generated prompts are **near-duplicates of each other** ("Would you volunteer to go first?" followed by "Is it true that you would volunteer to go first?"). The large count (1,172 Easy) comes from rewording the same question. In practice the questions matter less than the pace, so the fix is to make prompts trap-shaped: fast quick-fire chains designed to get a reflex "yes" ("Are you sitting down?", "Is that your drink?", "You said you weren't going to say it, right?"). Fewer but better is the right trade here.

### Two Truths and a Lie
**Usage 4 · Fun 4**

Works well in a café, especially for friends who think they know each other. The app's role is small, because players make up their own statements. That is fine. Our prompts give a topic so nobody freezes ("A surprising talent"), which is a real help.

To improve: Hard prompts are long and templated ("Three honest-sounding remarks about your food preferences where only two are real"). Keep them short: "Food", "A trip", "School days", "Something you're secretly good at". This is a strong fit for Table Vote: everyone votes privately on which statement is the lie, then the reveal.

---

## Solid supporting games

### Speed Drawing
**Usage 4 · Fun 4** (if the café supplies paper and pencils)

The best paper game. Very easy to start: 16 mystery cards, tap to reveal, draw, guess. It works for families and friends. Content is large.

Recommendation: include it in café picks **only when the venue confirms it hands out paper** (a setting in the venue panel). Cafés that put paper placemats or a small pad on tables get a lot from it. Sell a branded PaperClub pad as an add-on.

### Categories Countdown and Rapid Fire
**Usage 4 / 3 · Fun 3 / 3**

Both work, but they overlap heavily with the 5-Second Challenge and share the same category banks. Rapid Fire prompts are dry and repetitive ("Name one example: words that end in -ish"). Three near-identical quick-thinking games in a café menu dilutes the menu. **Keep 5-Second as the hero**, keep Countdown, and drop Rapid Fire from café picks unless its prompts are rewritten as real general-knowledge or pop-culture quick-fire questions, which would make it a different, better game (a trivia round).

### Take a Side
**Usage 3 · Fun 3**

It uses the same dilemma bank as Would You Rather (identical counts: 870 / 710 / 418), so to a guest it is the same content with more speaking. Merge into Hot Takes as described above.

### Scattergories
**Usage 3 · Fun 4**

Well built (validated letter and category pairs, scoring modes, timers) and a well-loved game. In a café it costs a round of paper, a pen per person and 3 to 10 minutes of quiet writing, which is harder with food on the table. Good for a long-stay table (board-game cafés, weekend afternoons). Keep it in the library, not in the default picks.

### The Impossible Drawing and Doodle Detective
**Usage 3 · Fun 4 / 3**

The Impossible Drawing is funny ("ridiculous ideas meet wonky art") and works for adults. Doodle Detective needs 3+ players and its deduction is slower. Same paper caveat as Speed Drawing; offer them when the venue has paper.

---

## Niche: families or confident groups only

### Word Association
**Usage 3 · Fun 2.** A fine filler that needs almost no app; the app only shows a starting word. Keep it, but don't promote it.

### Table Topics, Convince Us, What Would You Do?, Story in 60 Seconds
**Usage 2 · Fun 2 to 3.** These are speaking-skills games. They are well suited to the original family and education product (children practising speaking), and parents will value them. In a café, putting one person on the spot to speak for a minute is uncomfortable for many adults, and the generated prompts make it worse: "Your sports team must give feedback that may hurt. How would you decide what to do…", "Every sports team should teach cooking to everyone." These read like classroom exercises and sometimes don't make sense, because they are assembled from templates. Keep them in the family collection; remove them from the café menu. If Convince Us is kept for friends, it needs hand-written, absurd propositions ("Convince us that cats are secretly running the café").

### Opposite Answers
**Usage 2 · Fun 3.** The mechanic (answer wrong on purpose, fast) is genuinely funny. The prompts let it down: most Medium and Hard prompts are arithmetic ("What is eighty three plus forty nine?"), which makes the player do sums instead of being silly. Use prompts with an obvious answer: "What colour is the sky?", "What do cows say?", "What's on the menu at this café?" Fixed, this could move to the supporting tier.

### Invent Something, Story Builders
**Usage 2 · Fun 3.** Good, well-designed kids' games. For families with children aged 5 to 10, keep them available. Not for friends groups.

---

## Leave out of the café menu

These games are well built and good for the home product. They do not suit a café table, and promoting them would make the product look weaker in a demo.

- **Word Ladder.** A solo puzzle. One person solves while the others watch.
- **Anagram Race.** Similar: one person solving. Some groups enjoy it, but only competitively and only on paper.
- **Secret Code.** Decoding with paper and pencil is a worksheet activity. Kids at home like it; café guests will not.
- **Paper Battleship.** Strictly 2 players, two hidden grids, 20+ minutes. Couples might play it, but it occupies the phone and leaves anyone else out.
- **Paper Escape Room.** A genuinely good game (validated puzzles, 4 to 6 locks), but it takes 30 minutes, needs paper and full concentration. Possible future fit: an event-night product ("Escape Room Thursday") that the café runs, not something guests pick from a menu.

---

## Cross-cutting findings

1. **Content quality over quantity.** The headline "tens of thousands of prompts" is true, but a lot of it is templated, and in a demo a templated prompt is easy to spot. The two best café games (Most Likely To, Hot Takes) have the least content. Shift writing effort there: 300+ hand-written prompts per level for those two, written in English and natively in Najdi Arabic, not translated.
2. **A Friends tier.** Today the levels are children (Easy, Medium) and adults (Hard). For cafés, "Hard" ends up meaning "serious". Friends want a "Social / Cheeky" tone that is funny, a bit teasing, and still clean for the Saudi market. Table Vote already labels its levels "Warm-up / Social / Deeper", which is the right direction; apply it everywhere in café mode.
3. **The menu inside the games is a strong selling point.** Extend it to Table Vote (menu polls, "Most likely to order the…") and Hot Takes. That is what makes the café's owner feel the product is theirs.
4. **Too many similar games weakens the menu.** 27 games on a café page is a lot of choice. Show about 8 in café mode, grouped by "Everyone on their phones" (Table Vote), "Pass the phone" and "Grab a pen", and keep the rest behind "More games".
5. **Sessions should fit around the meal.** Every café game should be playable in 2 to 5 minute bursts and survive a pause. Most spoken games already do this.
6. **Measure in the pilot.** Track which games are started, how many rounds are played and how often a table abandons a game in the first round. That data should override this review.

## Priority list

1. Make Table Vote the hero of café mode: QR join, more modes (Hot Takes, Guess the majority, menu poll), scoring and a better reveal.
2. Write 300+ hand-written prompts per level for Most Likely To and Hot Takes, in English and native Najdi Arabic.
3. Add a Friends / Social tone to Would You Rather and Hot Takes.
4. Merge Take a Side into Hot Takes; fix Opposite Answers prompts; rewrite Don't Say Yes or No prompts as quick traps.
5. Cut the café default menu to about 8 games and add a "venue provides paper" switch that enables the drawing games.
6. Instrument game starts, rounds and drop-off per venue for the pilot.
