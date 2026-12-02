// River Race's race (GAME-10a): the boats, where the finish is, the questions
// a race deals, and what Luna says along the way. RiverRace.tsx plays it; the
// passages are in src/data/grade34/mainIdea.ts.
//
// Every line Luna says here is a whole `{ text }` part, so the voice render
// finds it in this file and she says it from a rendered clip. Her lines for a
// right answer are the game's own in `PER_GAME` (engine/luna.ts).

import {
  MAIN_IDEA_PASSAGES,
  MAIN_IDEA_QUESTIONS,
  type MainIdeaAsk,
  type MainIdeaChoice,
  type MainIdeaKind,
  type MainIdeaPassage
} from '@/data/grade34/mainIdea';
import { shuffle } from '../../engine/content';
import { deal } from '../../engine/deck';

/** About this many questions a race, however many play (the teacher: 20 a play). */
export const RACE_QUESTIONS = 20;

/** One to this many players, taking turns on one screen. */
export const MOST_PLAYERS = 5;

/**
 * A turn's misses before its right answer is shown (as in every game, from
 * the third miss): the boat stays where it is, and the turn passes.
 */
export const MISSES_TO_SHOW = 3;

export interface Boat {
  /** its rower, an emoji */
  animal: string;
  /** what the children call it: on its lane and its Go button */
  name: string;
  /** Luna, when it's this boat's turn */
  turn: { text: string };
  /** Luna, when it wins */
  win: { text: string };
}

/**
 * The five boats, in turn order: an animal each, and a colour each (its lane's
 * tint, the Play Shelf's picture tints 1 to 5, by its place here).
 */
export const BOATS: Boat[] = [
  { animal: '🦊', name: 'Fox', turn: { text: 'Fox, it’s your turn!' }, win: { text: 'Fox wins the race! Hooray!' } },
  { animal: '🐸', name: 'Frog', turn: { text: 'Frog, it’s your turn!' }, win: { text: 'Frog wins the race! Hooray!' } },
  { animal: '🦆', name: 'Duck', turn: { text: 'Duck, it’s your turn!' }, win: { text: 'Duck wins the race! Hooray!' } },
  { animal: '🐻', name: 'Bear', turn: { text: 'Bear, it’s your turn!' }, win: { text: 'Bear wins the race! Hooray!' } },
  { animal: '🐰', name: 'Rabbit', turn: { text: 'Rabbit, it’s your turn!' }, win: { text: 'Rabbit wins the race! Hooray!' } }
];

/**
 * How many play, picked on the game's start screen (its start choice, in
 * place of "how tricky"): Luna asks, and says each number as it's tapped.
 */
export const PLAYERS_ASK = { text: 'How many players?' };

export const PLAYER_CHOICES: { value: number; label: string; said: { text: string } }[] = [
  { value: 1, label: '1 player', said: { text: 'One player.' } },
  { value: 2, label: '2 players', said: { text: 'Two players.' } },
  { value: 3, label: '3 players', said: { text: 'Three players.' } },
  { value: 4, label: '4 players', said: { text: 'Four players.' } },
  { value: 5, label: '5 players', said: { text: 'Five players.' } }
];

/** Luna's other lines in a race. */
export const RACE_LINES = {
  /** one player reaches the finish */
  soloWin: { text: 'You made it to the finish! Hooray!' },
  /** the third miss: the right answer shows, and the boat waits */
  shown: { text: 'Here is the main idea. Your boat waits this time.' }
};

/**
 * Luna's spoken hint for a wrong choice, by what was wrong with it. It names
 * no answer, and the player tries again.
 */
export const HINTS: Record<Exclude<MainIdeaKind, 'right'>, { text: string }> = {
  detail: { text: 'That is only one small part. What is the whole story about?' },
  big: { text: 'That is too big. This story is about something smaller.' },
  notSaid: { text: 'The story does not talk about that. Look for what it does say.' }
};

/** How many play, kept to 1 to 5. */
export const playersOf = (choice: number | undefined): number =>
  Math.min(MOST_PLAYERS, Math.max(1, Math.round(choice ?? 1)));

/**
 * Steps from the start to the finish, set by how many play, so a race asks
 * about 20 questions: 20 for one player, 10 for two, 7, 5 and 4 for three,
 * four and five. Everyone right every time, the last of them is the
 * winner's 20th, 19th, 19th, 17th or 16th; a few misses bring it to about 20.
 */
export function finishFor(players: number): number {
  return Math.ceil(RACE_QUESTIONS / playersOf(players));
}

/** One question of a race: a passage and what it asks about it. */
export interface Turn {
  passage: MainIdeaPassage;
  ask: MainIdeaAsk;
  question: { text: string };
  /** its four choices, in the order shown */
  choices: MainIdeaChoice[];
  /** what "Read it to me" says: the passage, then the question */
  read: { text: string }[];
}

const turnOf = (passage: MainIdeaPassage, ask: MainIdeaAsk): Turn => ({
  passage,
  ask,
  question: MAIN_IDEA_QUESTIONS[ask],
  choices: shuffle(passage[ask]),
  read: [...passage.lines, MAIN_IDEA_QUESTIONS[ask]]
});

/**
 * A race's questions, in the order they're asked: every passage once, each
 * asking one of its two questions, then every passage again asking the other,
 * so a long race never runs short. The kinds come in shuffled pairs, so both
 * are asked within the first two turns, and turn by turn neither player gets
 * only one kind. The deck shuffles the passages, a new order every race.
 */
export function dealTurns(): Turn[] {
  const passages = deal('river-race', MAIN_IDEA_PASSAGES, MAIN_IDEA_PASSAGES.length, p => p.id);
  const asks: MainIdeaAsk[] = [];
  while (asks.length < passages.length) asks.push(...shuffle<MainIdeaAsk>(['about', 'title']));
  const other = (ask: MainIdeaAsk): MainIdeaAsk => (ask === 'about' ? 'title' : 'about');
  return [
    ...passages.map((p, i) => turnOf(p, asks[i])),
    ...passages.map((p, i) => turnOf(p, other(asks[i])))
  ];
}

/** Whose turn is next: each player in order, round and round. */
export const nextPlayer = (player: number, players: number): number => (player + 1) % Math.max(1, players);
