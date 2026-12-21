# The Last Order: a full game, step by step

A sample game for 4 players: Ali, Sara, Omar and Lina. It takes about 30 minutes. One phone sits in the middle of the table. The words in *italics* are what the players say out loud.

Every game gets one of **10 different stories**. The one who did it, the reason, and the hiding place are different each time. The phone remembers which stories you played, so a group that comes back gets a new one.

This walkthrough uses the story where Saud, the supplier, did it. Yours will be different.

## Two ways to play

At setup the group chooses how to play. **Everyone on their own phone** is the default. **One shared phone** is the old way, where one phone is passed around (the steps below).

On own phones, one phone stays in the middle and runs the game. Nothing secret is ever shown on it.

* **Secret cards.** The middle phone shows a QR code for each player in turn. The player scans it with their own camera and their secret card opens on their phone, behind a **Show my secret card** button. The card hides itself when the screen is left. If a phone cannot scan, the middle phone can copy the link or show the card on itself (**Show the card on this phone instead**).
* **Clues.** Part 1 clues arrive with the card. At the start of part 2 and part 3 the middle phone shows one shared code. Everyone scans it and the new clues appear on their phones. The player who gets a private note for that part also sees it, behind a button. Nobody else does. There is no "give the phone to" step.
* **How it works.** A code holds only the story, the character and the part. All the words are inside the app. Nothing goes to a server, and nothing is stored except on each phone (key `pc-lastorder-phone`). The page is `/last-order`, with the code after the `#`. Each phone remembers its card and the latest part, and never goes back to an earlier part.
* **Fixing a wrong scan.** Each card code carries a seat number, so a phone says "Card 2" and the table can see when two phones say the same number. The middle phone can go back to the previous player's code (**Show the previous player's code again**, or **Change the players** from card 1). During the game, **Pause** and **Recap** have **Card codes** to show any player's code again. On a player's phone, **This is not my card. Scan again** drops the card (the clues stay). A card code that would replace a different card on a phone asks first (**Use this new card?**), so a stray scan cannot swap a card by accident.
* **Back and restart.** From the second step on, **← Back** goes to the step before (and to the previous player on the turns step). **Pause** has **Start over**, which asks before ending the game and returning to setup. Tested in `tests/last-order-rescan-browser.ts`.
* The timers, the choice of where Nasser is, who did it, and the final reveal stay on the middle phone.

## The steps (one shared phone)

| # | Screen | What you do | Time |
|---|---|---|---|
| 1 | Setup | Choose the number of players. Type the names. For each player choose Man, Woman or Either: the secret character is the same gender (there are three men and three women, so with four or more of one gender the extra players get the other, unless they pick Either). Tap **Give out the secret cards**. | 1 min |
| 2 | Secret cards | The phone says "Give the phone to Ali". Ali taps **Show my card**, reads it, and taps **Hide the card**. Then the next player does the same. Everyone else looks away. | 3 min |
| 3 | The scene | One person reads the story aloud. Then read the four clues. Tap **Start the introductions**. | 2 min |
| 4 | Say who you are | The phone shows whose turn it is. That player says who they are and where they were from 10:00 to 10:15. Tap **Next player**. | 3 min |
| 5 | Ask questions | Tap **Start the clock**. Talk for 3 minutes. | 3 min |
| 6 | The lights go out | Read the new clues aloud. | 1 min |
| 7 | A private note | The phone names one player. The others look away. That player reads a secret note. They can share it or keep it. | 1 min |
| 8 | Share what you know | Tap **Start the clock**. Talk for 3 minutes. | 3 min |
| 9 | The last clues | Read the new clues aloud. There may be another private note. | 2 min |
| 10 | Talk it out | Tap **Start the clock**. Talk for 3 minutes. | 3 min |
| 11 | Where is Nasser? | Agree on a place. Tap it. Tap **Lock it in**. | 1 min |
| 12 | Who did it? | Count "three, two, one". Everyone points. Tap the person with the most fingers. | 1 min |
| 13 | The truth | Tap through to see the answer and everyone's secret. | 3 min |

## What it sounds like

**Say who you are**
- Ali: *I am Noura, the pastry chef. I was in the kitchen, packing pastries.*
- Sara: *I am Hessa, the cashier. I was at the cash desk.*
- Omar: *I am Saud, the supplier. I sat at table two and read my emails.*
- Lina: *I am Rayan, the barista. I was at the coffee machine all night.*

**Ask questions**
- Sara: *Saud, you never left your seat? Not once?*
- Omar: *Only to go to the toilet.*
- Lina: *Someone went out of the back door at 10:25. Was it you, Noura?*
- Ali: *No. I was in the kitchen.* (Ali is not lying. She just knows the answer is Rayan's secret, and she says nothing.)

**A private note (Sara)**
She reads that Saud and Nasser had an angry talk about a bill at 9:30. She decides to say it: *I saw Nasser and Saud arguing at 9:30.* Now everyone looks at Omar.

**Share what you know**
- Ali: *At 10:30 I heard a knock from the kitchen side. And the cold room was locked.*
- Lina: *In the dark I saw a phone light in the back corridor.*
- Sara: *Saud, you said you never left your seat.*
- Omar: *Maybe the light was my phone?* Everyone laughs.

**Talk it out**
The table thinks it is Saud. Omar tries: *It is Rayan! He went out of the back door.* Lina tells her secret: *OK, I was on a job call. But I was at the machine at 10:15.* Now everyone looks at Omar again.

**Decide**
*The cold room.* Then "three, two, one", and three people point at Omar. Sara taps Saud and taps **Lock it in**.

**The truth**
The phone shows where Nasser was, who did it, and what happened. Then it shows everyone's secret. Omar says "I almost got away with it!"

## Tips
- You can lie about your secret. You cannot lie about the clues.
- If you are the one who did it: keep your answers short. Point at someone else, but only once.
- Use the **Pause** button when the food comes.
- If the table goes quiet, ask someone a question. That is the whole game.

## Najdi Arabic

The Last Order is also played in Najdi Saudi Arabic (آخر طلب). It is written as its own script, not translated line by line (src/lastOrder/ar.ts, with the screens in LastOrder.tsx and PlayerPhone.tsx).

- **The cast** has Arabic names and roles. Three characters are men (سعود، ريّان، خالد) and three are women (نورة، مها، حصة).
- **Gender.** Each secret card is written to the person holding it, so the Arabic changes for a man and a woman ("إنت" or "إنتِ", "اللي تعرفه" or "اللي تعرفينه"). The same goes for the private notes and for the culprit's goal. This is why the gender choice at setup matters in Arabic as well.
- **Tone.** Everyday Najdi ("الحين", "وش", "سوّاها", "ربع"), short sentences, easy to read out loud. Café items and brands are said the way people say them (كرك, جيز كيك).
- **Clues and places** are rewritten so that each clue points at the same fact as in English. The answer check accepts the place in either language, so a language switch never makes a correct answer wrong.
- **Layout.** Right to left. Back arrows point right and next arrows point left. Numbers are Western digits.
- **Testing.** src/lastOrder/arabic.test.ts (every card, clue and step is Arabic with no English left, genders differ, English is untouched) and tests/long-table-arabic-browser.ts (both games to the end at 360 and 390 px).
- **Not done yet:** a native Najdi speaker has not read the copy. Please have one read it before it goes in front of guests.
