import{localized}from'../lastOrder/localized';
import{arRoles,arEvents,arCampfire,arEndings,AR_SUPPLY,AR_TURNED}from'./ar';
/**
 * The Lost Spring: a team game for 3 to 6 friends. Everyone is on the same side.
 * The village well is dry. The team crosses the desert to find a hidden spring.
 *
 * Writing rules (same as The Last Order): simple English, short sentences, no jargon.
 */
export type RoleId = 'guide' | 'medic' | 'scout' | 'cook' | 'trader' | 'fixer';
export type Role = { id: RoleId; name: string; skill: string };
const enRoles: Record<RoleId, Role> = {
  guide: { id: 'guide', name: 'The Guide', skill: 'Knows the paths, the stars and the weather.' },
  medic: { id: 'medic', name: 'The Medic', skill: 'Helps people who are hurt or sick.' },
  scout: { id: 'scout', name: 'The Scout', skill: 'Sees danger early and finds things.' },
  cook: { id: 'cook', name: 'The Cook', skill: 'Makes food last and keeps people happy.' },
  trader: { id: 'trader', name: 'The Trader', skill: 'Talks to people and makes good deals.' },
  fixer: { id: 'fixer', name: 'The Fixer', skill: 'Repairs things and builds what is needed.' }
};
export const roleIds = Object.keys(enRoles) as RoleId[];

export type Supply = 'water' | 'food' | 'hope';
export const SUPPLIES: Supply[] = ['water', 'food', 'hope'];
const enSupplyLabel: Record<Supply, string> = { water: 'Water', food: 'Food', hope: 'Hope' };
export type Delta = Record<Supply, number>;
export const d = (water: number, food: number, hope: number): Delta => ({ water, food, hope });
export type Outcome = { text: string; delta: Delta };
export type Option = {
  label: string;
  /** Chance of the good result, from 0 to 1. A safe option is 1 and has no bad result. */
  chance: number;
  /** If this role uses its skill, the chance goes up to SKILL_CHANCE. */
  skill?: RoleId;
  good: Outcome;
  bad?: Outcome;
};
export type GameEvent = { id: string; title: string; lead: RoleId; story: string; options: [Option, Option, Option] | Option[] };
export const START_SUPPLY = 6, MAX_SUPPLY = 10, SKILL_CHANCE = 0.85;
export const STOPS = 8;
/** After these stops (counting from 1) the team sits at a campfire. */
export const CAMPFIRE_AFTER = [3, 6];

const safe = (label: string, text: string, delta: Delta): Option => ({ label, chance: 1, good: { text, delta } });
const risk = (label: string, chance: number, skill: RoleId, good: Outcome, bad: Outcome): Option => ({ label, chance, skill, good, bad });
const o = (text: string, delta: Delta): Outcome => ({ text, delta });

const enOpening: GameEvent = {
  id: 'start', title: 'Setting out', lead: 'trader',
  story: 'The village well has dried up. Your team will cross the desert to find the hidden spring. The camels are ready. What do you load first?',
  options: [
    safe('More water', 'The camels carry extra water. The food bags are a little lighter.', d(2, -1, 0)),
    safe('More food', 'You pack plenty of food. There is a little less water.', d(-1, 2, 0)),
    safe('Say goodbye to the village', 'The people sing for you and give you small gifts. You leave full of hope.', d(0, 0, 2))
  ]
};
const enFinal: GameEvent = {
  id: 'spring', title: 'The last dune', lead: 'guide',
  story: 'The hidden spring must be just behind the last dune. Everyone is tired. The sun is going down.',
  options: [
    safe('Rest first, then climb', 'You sleep a little and climb at sunrise. You feel stronger.', d(-1, -1, 1)),
    risk('Climb together now', 0.5, 'guide', o('You climb together and see green palm trees! You run down to the water.', d(0, 0, 3)), o('The sand slides under your feet. You get there late and very tired.', d(-2, -1, -1))),
    risk('Send the scout ahead', 0.5, 'scout', o('The scout finds a short path. You are at the spring in minutes!', d(1, 0, 2)), o('The first path is blocked. You must turn back and go around.', d(-2, 0, -2)))
  ]
};

const enEvents: GameEvent[] = [
  {
    id: 'storm', title: 'The sandstorm', lead: 'guide',
    story: 'A huge wall of sand is rolling toward you. You only have a few minutes.',
    options: [
      safe('Wait it out in the tents', 'You wait for hours. Nobody is hurt, but the food is full of sand.', d(0, -2, 0)),
      risk('Walk through the storm', 0.45, 'guide', o('The guide finds a path. You get past the storm and save a whole day!', d(0, 1, 2)), o('You get lost and walk in circles. Water spills from a torn bag.', d(-3, 0, -1))),
      risk('Dig a shelter in the dunes', 0.5, 'fixer', o('You build a strong shelter. The storm passes and everyone rests well.', d(0, 0, 2)), o('The shelter falls down. Everyone is covered in sand.', d(-1, -1, -2)))
    ]
  },
  {
    id: 'sun', title: 'The burning sun', lead: 'medic',
    story: 'The sun is very hot. Two people feel dizzy.',
    options: [
      safe('Rest in the shade until evening', 'You rest all afternoon. Everyone feels better, but you drink a lot.', d(-2, 0, 0)),
      risk('Keep walking slowly', 0.45, 'medic', o('The medic gives everyone cool cloths and salt water. You keep going and gain time.', d(0, 1, 1)), o('Someone faints. You stop and use a lot of water to help.', d(-3, 0, -1))),
      risk('Walk at night instead', 0.5, 'scout', o('The scout leads you under the moon. The night is cool and the walk is easy.', d(1, 0, 2)), o('In the dark you miss the path. You lose time and hope.', d(0, -1, -3)))
    ]
  },
  {
    id: 'saddle', title: 'The broken strap', lead: 'fixer',
    story: 'A strap breaks. The heavy bags fall off a camel.',
    options: [
      safe('Pick everything up and walk slowly', 'It takes a long time to put everything back. Some food is lost.', d(0, -1, -1)),
      risk('Fix the strap with rope', 0.5, 'fixer', o('The fixer ties a strong knot. The strap is better than before!', d(0, 0, 2)), o('The rope breaks again. A bag of food rolls away.', d(0, -3, -1))),
      risk('Repack all the bags', 0.5, 'cook', o('The cook packs the bags in a smart way. Everything fits.', d(1, 1, 0)), o('The bags are too heavy. Everyone gets tired fast.', d(-1, -1, -2)))
    ]
  },
  {
    id: 'trader', title: 'A traveling trader', lead: 'trader',
    story: 'A trader stops you on the road. He has water, but he wants something in return.',
    options: [
      safe('Say no, thank you, and walk on', 'You walk on. You wonder if you made a mistake.', d(0, 0, -2)),
      risk('Make a deal', 0.5, 'trader', o('The trader smiles. You swap a little food for a lot of water.', d(3, -1, 0)), o('The deal is bad. You pay too much for a little water.', d(1, -3, -1))),
      risk('Cook him a meal', 0.5, 'cook', o('He loves the food. He gives you water and tells you a shortcut!', d(2, 0, 1)), o('He does not like the food. He leaves without a word.', d(0, -2, -1)))
    ]
  },
  {
    id: 'prints', title: 'Footprints in the sand', lead: 'scout',
    story: 'The scout finds fresh footprints. Many people walked here.',
    options: [
      safe('Walk around the footprints', 'You take a longer way. It is safe, but you are tired.', d(-1, -1, 0)),
      risk('Follow the footprints', 0.5, 'scout', o('They lead to a small camp. The people share their food with you.', d(0, 2, 1)), o('The footprints go in a circle. You waste half a day.', d(-2, -1, -1))),
      risk('Call out and wave', 0.5, 'trader', o('Friendly travelers come to say hello. They show you the way to a well.', d(2, 0, 1)), o('Nobody answers. The team feels alone.', d(-1, 0, -2)))
    ]
  },
  {
    id: 'snake', title: 'A visitor in the night', lead: 'medic',
    story: 'In the night something moves in a food bag. It is a snake!',
    options: [
      safe('Wake everyone and move away', 'You move away and wait for the sun. Nobody sleeps much.', d(0, -1, -1)),
      risk('Catch it carefully', 0.5, 'scout', o('The scout catches it with a stick. Everyone cheers!', d(0, 0, 2)), o('The snake gets away and ruins some food.', d(0, -3, -1))),
      risk('Scare it away with fire', 0.5, 'cook', o('The fire scares the snake away. You sleep well.', d(0, 1, 1)), o('A bag of food catches fire. You put it out, but some food is lost.', d(0, -3, 0)))
    ]
  },
  {
    id: 'well', title: 'The old well', lead: 'fixer',
    story: 'You find an old well. The rope is broken and the bucket is gone.',
    options: [
      safe('Leave it and walk on', 'You walk on. That well could have saved you water.', d(-1, 0, -1)),
      risk('Make a new rope', 0.5, 'fixer', o('The fixer makes a strong rope. You pull up fresh, cold water!', d(3, 0, 0)), o('The rope breaks and the bucket falls in. The well is now useless.', d(-1, 0, -2))),
      risk('Send someone down', 0.5, 'scout', o('The scout finds water at the bottom and fills the bags.', d(2, 0, 1)), o('The scout slips and gets hurt. You must rest.', d(-1, -1, -2)))
    ]
  },
  {
    id: 'cold', title: 'A cold night', lead: 'cook',
    story: 'The night is very cold and the wind is strong. The fire is small.',
    options: [
      safe('Sleep close together', 'Everyone is cold, but you save the wood and the food.', d(0, -1, -1)),
      risk('Make a big fire', 0.5, 'cook', o('The cook builds a big warm fire. Everyone eats hot soup and tells jokes.', d(0, -1, 3)), o('The wind blows sparks and burns a tent.', d(0, -1, -3))),
      risk('Walk to keep warm', 0.5, 'guide', o('You walk under the stars. You cover a lot of ground.', d(1, 0, 1)), o('You get tired and the camels are unhappy.', d(-1, -1, -2)))
    ]
  },
  {
    id: 'camel', title: 'The missing camel', lead: 'scout',
    story: 'In the morning one camel is gone.',
    options: [
      safe('Share its bags between the other camels', 'Everyone carries more. It is slow, but all the bags are safe.', d(-1, -1, 0)),
      risk('Look for it', 0.5, 'scout', o('The scout follows the tracks and finds the camel eating dates! It brings some back.', d(0, 2, 1)), o('You look for hours and find nothing. You lose time and water.', d(-2, 0, -2))),
      risk('Sing the song from home', 0.5, 'guide', o('The camel hears the song and comes back! Everyone laughs.', d(0, 0, 3)), o('No camel comes. Everyone feels silly and sad.', d(-1, 0, -2)))
    ]
  },
  {
    id: 'map', title: 'The wrong map', lead: 'guide',
    story: 'The old map shows a river here. There is only dry sand.',
    options: [
      safe('Go back to the last good place', 'You lose a day, but now you are sure of the way.', d(-1, -1, 0)),
      risk('Try a new way anyway', 0.5, 'guide', o('The guide reads the stars. It is the right way, and shorter than before!', d(1, 0, 2)), o('It was the wrong way. You walk for hours.', d(-2, -1, -1))),
      risk('Let the camels choose', 0.5, 'scout', o('The camels walk to a hidden valley with a small pond.', d(2, 1, 0)), o('The camels only want to go home. You waste time.', d(-1, -1, -1)))
    ]
  },
  {
    id: 'stars', title: 'A night of stars', lead: 'cook',
    story: 'The sky is full of stars. Everyone is tired but happy.',
    options: [
      safe('Sleep early', 'You sleep well. You wake up strong.', d(0, 0, 1)),
      risk('Tell stories and sing', 0.5, 'trader', o('The trader tells the best story. Everyone laughs until late.', d(0, 0, 3)), o('You stay up too late. Everyone is slow and sleepy in the morning.', d(-1, -1, -1))),
      risk('Cook a special dinner', 0.5, 'cook', o('The cook makes a feast from small things. Everyone smiles.', d(0, -1, 3)), o('The food burns. The special dinner is a sad dinner.', d(0, -3, -1)))
    ]
  },
  {
    id: 'salt', title: 'The salt lake', lead: 'guide',
    story: 'You reach a big white salt lake. It looks like a shortcut.',
    options: [
      safe('Walk around the edge', 'The long way is safe, but it takes time.', d(-1, -1, 0)),
      risk('Cross the middle', 0.5, 'guide', o('The ground is hard. You cross in half the time!', d(1, 0, 2)), o('The salt cracks. The camels get stuck, and you work for hours.', d(-2, -1, -1))),
      risk('Test the ground first', 0.5, 'fixer', o('The fixer checks the ground with a stick and finds a safe path.', d(1, 1, 1)), o('The test takes a long time. Everyone is hot and cross.', d(-2, 0, -2)))
    ]
  },
  {
    id: 'village', title: 'A worried village', lead: 'trader',
    story: 'You reach a tiny village. The people look worried. They ask you for help.',
    options: [
      safe('Say sorry and walk on', 'You feel bad as you leave.', d(0, 0, -2)),
      risk('Help fix their well pump', 0.5, 'fixer', o('The fixer repairs the pump. The village gives you water and food.', d(2, 1, 1)), o('You cannot fix it. They thank you, but you lose half a day.', d(-1, -1, -1))),
      risk('Help a sick child', 0.5, 'medic', o('The medic helps the child feel better. The village gives you gifts.', d(1, 1, 2)), o('The child needs a doctor. The medic does everything possible. You leave feeling sad.', d(-1, 0, -2)))
    ]
  },
  {
    id: 'dates', title: 'The lone date tree', lead: 'cook',
    story: 'You see one date tree in the sand. It is full of fruit.',
    options: [
      safe('Pick the low dates only', 'You pick what you can reach. It is a small snack for everyone.', d(0, 1, 0)),
      risk('Climb for more', 0.5, 'scout', o('The scout climbs fast and drops a big bag of dates.', d(0, 3, 1)), o('The branch breaks. The scout falls and the dates are crushed.', d(0, -1, -3))),
      risk('Shake the tree', 0.5, 'fixer', o('A rain of dates falls! Everyone catches some.', d(0, 2, 1)), o('Only ants fall down. They get into the food.', d(0, -2, -1)))
    ]
  }
];

const enCampfire: string[] = [
  'What is the best meal you have ever eaten?',
  'What is your favorite place that you have ever been to?',
  'What were you afraid of when you were a child?',
  'Who would you take on a trip like this, and why?',
  'What is the funniest thing that happened to you on a trip?',
  'What small thing makes your day better?',
  'Name three things you would take to a desert island.',
  'What is the best gift you ever got?',
  'What is one skill you wish you had?',
  'Tell us about a time you got lost.',
  'What song makes you happy every time?',
  'What do you like best about the people at this table?',
  'What is something you are proud of?',
  'Where would you go if you could travel anywhere tomorrow?',
  'What is one thing you want to do this year?',
  'What is your earliest memory?'
];

export type EndingId = 'hero' | 'well' | 'close' | 'turned';
const enEndings: Record<EndingId, { title: string; text: string }> = {
  hero: { title: 'You are heroes!', text: 'You reach the spring with water, food and a happy team. The whole village comes to welcome you. People will tell this story for years.' },
  well: { title: 'You found the spring!', text: 'The team is tired, but you did it. You fill the bags with cold, clean water and head home. The village will have water again.' },
  close: { title: 'You just made it', text: 'You barely reach the spring. Your bags are almost empty. But the water is there, and the village will be saved.' },
  turned: { title: 'You turn back', text: 'The team has run out of something important. It is not safe to go on. You go home to rest, and promise to try again with a better plan.' }
};
const enTurned: Record<Supply, string> = {
  water: 'You ran out of water.',
  food: 'You ran out of food.',
  hope: 'The team lost all hope.'
};

// Arabic is a separate script of the same game: same stops, same chances and same numbers, with the words rewritten for the table.
const arEvent=(e:GameEvent):GameEvent=>{const a=arEvents[e.id];if(!a)return e;return{...e,title:a.title,story:a.story,options:e.options.map((o,i)=>({...o,label:a.o[i][0],good:{...o.good,text:a.o[i][1]},bad:o.bad?{...o.bad,text:a.o[i][2]||o.bad.text}:undefined}))as Option[]}};
export const roles=localized(enRoles,Object.fromEntries(roleIds.map(r=>[r,{...enRoles[r],...arRoles[r]}]))as Record<RoleId,Role>);
export const SUPPLY_LABEL=localized(enSupplyLabel,AR_SUPPLY);
export const openingEvent=localized(enOpening,arEvent(enOpening));
export const finalEvent=localized(enFinal,arEvent(enFinal));
export const events=localized(enEvents,enEvents.map(arEvent));
export const campfirePrompts=localized(enCampfire,arCampfire);
export const endings=localized(enEndings,arEndings);
export const TURNED_TEXT=localized(enTurned,AR_TURNED);
