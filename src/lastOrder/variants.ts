import type { Variant } from './case';
import { isArabic } from '../i18n/locale';
import { arVariants } from './ar';
/**
 * Ten ways the same night can have gone. Same café, same six people.
 * Each variant has a different person who did it, a different reason and a different hiding place.
 * Fair play: three witnesses each hold a secret fact that proves the culprit's story is false.
 * The game always deals at least one witness (two when only 3 people play).
 */
export const variants: Variant[] = [
  {
    id: 'saud-cold', culprit: 'saud', where: 'cold',
    crime: 'YOU DID IT. You also sell coffee to Brew Haus, the café down the road. They said you can be their only supplier if you bring them Nasser’s secret karak recipe. At 9:30 Nasser told you he will stop buying from you. At 10:12 you went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him into the cold room and locked the door from outside. You took the notebook from the open safe. You dropped a Brew Haus packet near the power box.',
    crimeHiding: 'You did it. You locked Nasser in the cold room and took the recipe for Brew Haus.',
    r2: ['The cold room door opened at 10:16 and closed at 10:17. It has not opened since.', 'The cold room locks from the outside. There is no handle on the inside.'],
    r3: 'A small packet marked “BH” is on the floor of the back corridor, next to the power box.',
    witnesses: ['khalid', 'maha', 'rayan'],
    know: {
      khalid: 'At 10:12 you passed Saud in the back corridor. He said, “I am looking for the toilets.” But the toilets are at the front.',
      maha: 'You can see table two from table four. At 10:10 Saud’s seat was empty and his laptop was shut. He was still not back when the lights went out.',
      rayan: 'From the coffee machine you can see the back corridor. In the power cut you saw a phone light there. It moved away from the office, toward the seats. You did not see who held it.'
    },
    whisper2: { to: 'hessa', text: 'At 9:30 you saw Nasser and Saud argue about a bill. Nasser said, “This is the last time.” Saud looked very angry.' },
    whisper3: { to: 'noura', text: 'At about 10:30 you heard a slow knocking from the kitchen side. You thought it was the fridge motor. The cold room lock was down. It is never left down.' },
    truth: [
      'Saud also sold coffee to Brew Haus. They promised to buy only from him if he brought them Nasser’s karak recipe. At 9:30 Nasser told Saud he would stop buying from him.',
      'At 10:12 Saud went to the back corridor. At 10:15 he turned off the power. When Nasser came to check, Saud pushed him into the cold room and locked it. He took the notebook from the open safe. By mistake, he dropped a Brew Haus packet.',
      'The police opened the cold room at 11:05. Nasser was cold and angry, but fine.'
    ],
    escape: 'Saud takes the notebook to Brew Haus.'
  },
  {
    id: 'hessa-roof', culprit: 'hessa', where: 'roof',
    crime: 'YOU DID IT. Tonight you found papers in the safe. Nasser is going to sell the café next week, and everyone will lose their job. You want to stop it. At 10:12 you left the cash desk and went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him up the stairs to the roof and locked the roof door with your key. You took the recipe notebook so the café cannot be sold.',
    crimeHiding: 'You did it. You locked Nasser on the roof and took the recipe so the café could not be sold.',
    r2: ['The stairs to the roof start in the back corridor. The roof door is locked, and the roof key is not on its hook.', 'The roof door has a small light. It showed “open” at 10:16 and “closed” at 10:17.'],
    r3: 'In the office there is a folder with papers about selling the café. It is open on the desk.',
    witnesses: ['rayan', 'maha', 'khalid'],
    know: {
      rayan: 'From the coffee machine you can see the cash desk. At 10:12 nobody was there, and the money drawer was open.',
      maha: 'At 10:13 you saw Hessa walk past table four toward the back corridor. She had her keys in her hand.',
      khalid: 'At 10:12 you saw Hessa in the back corridor. She said she was looking for a pen. She had her keys in her hand.'
    },
    whisper2: { to: 'saud', text: 'At 9:30 you heard Nasser on the phone. He said, “Yes, I will sign the papers next week.” He sounded sad.' },
    whisper3: { to: 'noura', text: 'At about 10:30 you heard soft steps and a knock from above the kitchen. You thought it was the roof fan.' },
    truth: [
      'Hessa found papers in the safe. Nasser was going to sell the café next week, and everyone would lose their job.',
      'At 10:12 Hessa left the cash desk and went to the back. At 10:15 she turned off the power. When Nasser came to check, she pushed him up to the roof and locked the door with her key. She took the recipe notebook so the café could not be sold.',
      'The police opened the roof door at 11:05. Nasser was cold and shocked, but fine.'
    ],
    escape: 'Hessa keeps the notebook, and the café is not sold.'
  },
  {
    id: 'noura-pantry', culprit: 'noura', where: 'pantry',
    crime: 'YOU DID IT. You want to open your own café. Last month you took a photo of one page of the recipe, but you need the whole notebook. At 10:12 you left the kitchen and went to the back corridor. At 10:15 you turned off the power. Nasser came to check. He saw you with the notebook. You pushed him into the kitchen pantry and put a chair under the door handle. You got the notebook from the safe. The code is on the plaque.',
    crimeHiding: 'You did it. You locked Nasser in the kitchen pantry and took the recipe to open your own café.',
    r2: ['The kitchen is dark and quiet. The key to the kitchen pantry is not on its hook.', 'There is spilled flour on the floor of the back corridor.'],
    r3: 'One chair is missing from the dining room. Nobody knows where it went.',
    witnesses: ['rayan', 'khalid', 'saud'],
    know: {
      rayan: 'From the coffee machine you can see the kitchen door. At 10:13 it was open. The kitchen was dark and empty.',
      khalid: 'At 10:11 you walked past the kitchen door on your way to the front. The light was off and nobody was inside.',
      saud: 'At 10:10 you saw someone in a white apron walk fast toward the back corridor. You did not see the face.'
    },
    whisper2: { to: 'maha', text: 'At 9:50 you saw Noura look at Nasser’s office door for a long time. Then she went back into the kitchen.' },
    whisper3: { to: 'hessa', text: 'At about 10:30 you heard a faint knock from the kitchen. You thought it was the water pipes.' },
    truth: [
      'Noura wants to open her own café. Last month she took a photo of one page of the recipe, but she needed the whole notebook.',
      'At 10:12 Noura left the kitchen. At 10:15 she turned off the power. Nasser saw her in the back corridor with the notebook. She pushed him into the kitchen pantry and put a chair under the door handle.',
      'The police opened the pantry at 11:05. Nasser was hungry and angry, but fine.'
    ],
    escape: 'Noura keeps the notebook and opens her own café.'
  },
  {
    id: 'khalid-van', culprit: 'khalid', where: 'van',
    crime: 'YOU DID IT. You owe a lot of money. A man promised to pay you well for Nasser’s secret recipe. At 10:10 you came in the back door. You did not wait at the front. At 10:15 you turned off the power. Nasser came to check. You pushed him into your delivery van, which is parked by the back door, and locked it. You took the notebook from the open safe.',
    crimeHiding: 'You did it. You locked Nasser in your van and took the recipe to sell it.',
    r2: ['A delivery van is parked at the back door. It is locked and the engine is cold.', 'The van’s lights flashed once at 10:16. That happens when a van is locked with a key.'],
    r3: 'A pink delivery paper is on the floor in the back corridor.',
    witnesses: ['hessa', 'maha', 'rayan'],
    know: {
      hessa: 'At 10:14 you looked toward the front door. Nobody was waiting at the cash desk, and nobody asked you for an order.',
      maha: 'Table four is next to the front door. In the power cut you saw nobody waiting there.',
      rayan: 'From the coffee machine you can see the back corridor. In the power cut you saw Khalid there, in his orange work jacket.'
    },
    whisper2: { to: 'saud', text: 'Your van and Khalid’s van are both parked at the back. Tonight Khalid’s van door was shut. He always leaves it open.' },
    whisper3: { to: 'noura', text: 'At about 10:30 you heard knocking from outside the back door. You thought it was the wind.' },
    truth: [
      'Khalid owed a lot of money. A man promised to pay him well for the café’s secret recipe.',
      'At 10:10 Khalid came in the back door. He did not wait at the front. At 10:15 he turned off the power. When Nasser came to check, Khalid pushed him into the delivery van and locked it. He took the notebook from the open safe.',
      'The police opened the van at 11:05. Nasser was hot and angry, but fine.'
    ],
    escape: 'Khalid sells the notebook, and nobody finds out.'
  },
  {
    id: 'maha-store', culprit: 'maha', where: 'store',
    crime: 'YOU DID IT. You are Cardamom Queen, the food blogger. Nasser hates your reviews. You want to be the first to post his secret karak recipe online. At 10:10 you left table four and went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him into the storeroom and turned the key. You took the notebook from the open safe.',
    crimeHiding: 'You did it. You locked Nasser in the storeroom and took the recipe to post it online.',
    r2: ['The storeroom door is locked. The storeroom key is not on its hook.', 'The storeroom is next to the power box in the back corridor.'],
    r3: 'A phone charger is on the floor of the back corridor.',
    witnesses: ['saud', 'rayan', 'hessa'],
    know: {
      saud: 'From table two you can see table four. At 10:10 Maha’s seat was empty, but her laptop was open. She was not back when the lights went out.',
      rayan: 'At 10:13 you looked at table four from the coffee machine. Maha was not there. Her laptop was open.',
      hessa: 'At 10:12 you saw Maha walk past the cash desk toward the back. She said, “Toilet.” But the toilets are at the front.'
    },
    whisper2: { to: 'khalid', text: 'At 10:12 you saw someone’s shadow in the back corridor. You thought it was a cleaner.' },
    whisper3: { to: 'noura', text: 'At about 10:30 you heard a faint knock from inside the wall by the storeroom. You thought it was a mouse.' },
    truth: [
      'Maha writes a food blog called Cardamom Queen. Nasser hated her reviews. She wanted to be the first to post his secret karak recipe.',
      'At 10:10 Maha left table four and went to the back. At 10:15 she turned off the power. When Nasser came to check, she pushed him into the storeroom and turned the key. She took the notebook from the open safe.',
      'The police opened the storeroom at 11:05. Nasser was dusty and angry, but fine.'
    ],
    escape: 'Maha posts the recipe online tomorrow.'
  },
  {
    id: 'rayan-toilet', culprit: 'rayan', where: 'toilet',
    crime: 'YOU DID IT. You have a new job at Brew Haus, the café down the road. They told you they want Nasser’s karak recipe. At 10:12 you left the coffee machine and went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him into the staff toilet and put a mop under the door handle. You took the notebook from the open safe. At 10:25 you went out of the back door for a phone call with Brew Haus.',
    crimeHiding: 'You did it. You locked Nasser in the staff toilet and took the recipe for Brew Haus.',
    r2: ['The staff toilet is next to the power box. Nobody has used it since 10:00.', 'The mop that is usually by the staff toilet is missing.'],
    r3: 'A wet mop is lying by the back door.',
    witnesses: ['maha', 'hessa', 'saud'],
    know: {
      maha: 'At 10:12 you were waiting for a second coffee. Nobody was at the coffee machine. It was cold.',
      hessa: 'At 10:13 you saw Rayan walk past the cash desk toward the back corridor.',
      saud: 'At 10:10 you asked Rayan for a coffee. He said, “One minute,” and went to the back.'
    },
    whisper2: { to: 'khalid', text: 'At 10:11 you saw Rayan in the back corridor. He was holding a mop.' },
    whisper3: { to: 'noura', text: 'At about 10:30 you heard banging from the staff toilet. You thought it was the water pipes.' },
    truth: [
      'Rayan got a new job at Brew Haus. They wanted Nasser’s karak recipe.',
      'At 10:12 Rayan left the coffee machine and went to the back corridor. At 10:15 he turned off the power. When Nasser came to check, Rayan pushed him into the staff toilet and put a mop under the door handle. He took the notebook. At 10:25 he went out the back door to call Brew Haus.',
      'The police opened the staff toilet at 11:05. Nasser was angry and needed some water, but he was fine.'
    ],
    escape: 'Rayan starts work at Brew Haus next week.'
  },
  {
    id: 'saud-store', culprit: 'saud', where: 'store',
    crime: 'YOU DID IT. For a year you sold Nasser old milk. Tonight at 9:30 Nasser found out. He said he will tell every café in the city. At 10:12 you went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him into the storeroom and locked it with the key from the hook. You took the recipe notebook to make him stay quiet.',
    crimeHiding: 'You did it. You locked Nasser in the storeroom and took the recipe to make him stay quiet.',
    r2: ['The storeroom door is locked. There is a smell of sour milk outside it.', 'The storeroom key is not on its hook.'],
    r3: 'A small carton of sour milk is on the floor of the back corridor.',
    witnesses: ['khalid', 'maha', 'noura'],
    know: {
      khalid: 'At 10:12 you passed Saud in the back corridor. He said, “I am looking for the toilets.” But the toilets are at the front.',
      maha: 'You can see table two from table four. At 10:10 Saud’s seat was empty and his laptop was shut. He was still not back when the lights went out.',
      noura: 'At 10:13 Saud walked past the kitchen door with his bag. He did not say anything.'
    },
    whisper2: { to: 'hessa', text: 'At 9:30 you saw Nasser open a carton of milk and smell it. He showed it to Saud. Saud’s face went white.' },
    whisper3: { to: 'rayan', text: 'At about 10:30 you heard soft banging from the storeroom wall. You thought it was a mouse.' },
    truth: [
      'For a year, Saud sold Nasser old milk. Tonight Nasser found out. He said he would tell every café in the city.',
      'At 10:12 Saud went to the back corridor. At 10:15 he turned off the power. When Nasser came to check, Saud pushed him into the storeroom and locked it. He took the recipe notebook so Nasser would stay quiet.',
      'The police opened the storeroom at 11:05. Nasser was angry, but fine.'
    ],
    escape: 'Saud keeps the notebook, and Nasser stays quiet.'
  },
  {
    id: 'hessa-toilet', culprit: 'hessa', where: 'toilet',
    crime: 'YOU DID IT. You have worked here for nine years. Tonight Nasser said no to your pay raise again. You are angry. At 10:12 you left the cash desk and went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him into the staff toilet and locked it with your key. You took the notebook from the safe, so he must pay you to get it back.',
    crimeHiding: 'You did it. You locked Nasser in the staff toilet and took the recipe to get a pay raise.',
    r2: ['The staff toilet is locked from the outside. It needs a key.', 'The key to the staff toilet is not on its hook.'],
    r3: 'A paper note on the cash desk says “Back soon.”',
    witnesses: ['saud', 'noura', 'maha'],
    know: {
      saud: 'From table two you can see the cash desk. At 10:12 nobody was there. The money drawer was open.',
      noura: 'At 10:13 you opened the kitchen door and saw Hessa in the back corridor. She said she was looking for toilet paper.',
      maha: 'At 10:14 you went to the cash desk to pay for your cheesecake. Nobody was there.'
    },
    whisper2: { to: 'rayan', text: 'At 9:00 you heard Hessa ask Nasser for a pay raise. He said, “Not now.” She went very quiet.' },
    whisper3: { to: 'khalid', text: 'At about 10:30 you heard a knock from the back corridor. You thought it was a pipe.' },
    truth: [
      'Hessa has worked at the café for nine years. Tonight Nasser said no to her pay raise again.',
      'At 10:12 Hessa left the cash desk and went to the back. At 10:15 she turned off the power. When Nasser came to check, she pushed him into the staff toilet and locked it. She took the notebook so he would have to pay her to get it back.',
      'The police opened the staff toilet at 11:05. Nasser was angry and needed some water, but he was fine.'
    ],
    escape: 'Hessa keeps the notebook until she gets her pay raise.'
  },
  {
    id: 'noura-cold', culprit: 'noura', where: 'cold',
    crime: 'YOU DID IT. At 9:00 Nasser told you he will close your kitchen. You wrote half of the recipes in the notebook. You think it belongs to you. At 10:12 you left the kitchen and went to the back corridor. At 10:15 you turned off the power. Nasser came to check. You pushed him into the cold room and locked the door. You took the notebook from the open safe.',
    crimeHiding: 'You did it. You locked Nasser in the cold room and took the recipe because you thought it was yours.',
    r2: ['The cold room fan is running very loud.', 'The cold room door has a lock on the outside. It was locked at 10:17.'],
    r3: 'A kitchen cloth with flour on it is on the floor of the back corridor.',
    witnesses: ['hessa', 'maha', 'khalid'],
    know: {
      hessa: 'At 10:09 you called into the kitchen to ask Noura about an order. Nobody answered.',
      maha: 'At 10:12 you saw Noura in her white apron walk to the back corridor. Her hands were full.',
      khalid: 'At 10:11 you walked past the kitchen door on your way to the front. The light was off and nobody was inside.'
    },
    whisper2: { to: 'saud', text: 'At 9:00 you heard Nasser tell Noura that her kitchen will close. She went very quiet. Then she started to clean very hard.' },
    whisper3: { to: 'rayan', text: 'At about 10:30 you heard a faint knock from the cold room. You thought it was ice falling.' },
    truth: [
      'At 9:00 Nasser told Noura he would close her kitchen. She wrote half of the recipes in the notebook, and she thought it belonged to her.',
      'At 10:12 Noura left the kitchen. At 10:15 she turned off the power. When Nasser came to check, she pushed him into the cold room and locked it. She took the notebook from the open safe.',
      'The police opened the cold room at 11:05. Nasser was cold and angry, but fine.'
    ],
    escape: 'Noura keeps the notebook. She says the recipes are hers.'
  },
  {
    id: 'khalid-roof', culprit: 'khalid', where: 'roof',
    crime: 'YOU DID IT. Today Nasser told you that you will lose your job because you sleep in your van. You are angry. At 10:10 you came in. You did not wait at the front. At 10:15 you turned off the power. Nasser came to check. You pushed him up the back stairs to the roof and shut the door with the bolt. You took the notebook from the open safe.',
    crimeHiding: 'You did it. You locked Nasser on the roof and took the recipe to get back at him.',
    r2: ['The back stairs lead to the roof. The roof door opened at 10:16 and closed at 10:17.', 'The roof door has a bolt on the outside. The bolt is shut.'],
    r3: 'There is mud on the back stairs.',
    witnesses: ['saud', 'rayan', 'noura'],
    know: {
      saud: 'At 10:13 you saw Khalid walk past table two toward the back corridor. He did not look at you.',
      rayan: 'From the coffee machine you can see the front desk. At 10:12 nobody was waiting there. Khalid’s delivery bag was on the counter, but he was not.',
      noura: 'At 10:11 Khalid walked past the kitchen door toward the back corridor. He did not stop to say hello.'
    },
    whisper2: { to: 'hessa', text: 'Today Nasser told you he will fire Khalid. You said nothing. Khalid does not know that you know.' },
    whisper3: { to: 'maha', text: 'At about 10:30 you heard a faint knock from above the ceiling. You thought it was birds.' },
    truth: [
      'Today Nasser told Khalid he would lose his job, because he sleeps in his van. Khalid was very angry.',
      'At 10:10 Khalid came in and did not wait at the front. At 10:15 he turned off the power. When Nasser came to check, Khalid pushed him up to the roof and shut the bolt. He took the notebook from the open safe.',
      'The police opened the roof door at 11:05. Nasser was cold and angry, but fine.'
    ],
    escape: 'Khalid throws away the notebook, and nobody finds out.'
  }
];

/** The same variant with its words in Arabic when Arabic is on. The structure (who, where, witnesses) is the same in both. */
export const textOf = (v: Variant): Variant => {
  if (!isArabic()) return v;
  const a = arVariants[v.id];
  return a ? { ...v, crime: a.crime, crimeHiding: a.crimeHiding, r2: a.r2, r3: a.r3, know: a.know, whisper2: { to: v.whisper2.to, text: a.whisper2 }, whisper3: { to: v.whisper3.to, text: a.whisper3 }, truth: a.truth, escape: a.escape } : v;
};
