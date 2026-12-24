import type { KeyItem } from '@/components/kit';
import { PRIZE_SHOWN, SPACE_PICTURE } from './River';

/**
 * Boat Race's power-up key (GAME-17): every special space on the river, every
 * prize a mystery box holds, the hot streak and the flag, each drawn as the
 * river draws it. Each line is said whole in Luna's voice when its row is
 * tapped, so it's written as a `{ text }` part for the voice render. The
 * numbers are race.ts's (ZOOM, BOX_ZOOM, STREAK_NEEDS, STREAK_BOOST):
 * powerup-key-check reads them there and fails a line that says otherwise.
 */
const row = (id: string, picture: string, name: string, said: { text: string }): KeyItem => ({ id, picture, name, line: said.text });

/** What a mystery box can hold: under its row in the key, set in (GAME-19). */
const BOX_PRIZES: readonly KeyItem[] = [
  row('push', PRIZE_SHOWN.push.big, 'Push', { text: 'A push moves your boat ahead 1 space.' }),
  row('boost', PRIZE_SHOWN.boost.big, 'Boost', { text: 'A boost moves your boat ahead 2 spaces.' }),
  row('mega', PRIZE_SHOWN.mega.big, 'Mega boost', { text: 'A mega boost moves your boat ahead 4 spaces!' }),
  row('double', PRIZE_SHOWN.double.big, 'Double Move', { text: 'A Double Move makes your next move count twice.' }),
  row('shield', PRIZE_SHOWN.shield.big, 'Whirlpool Shield', { text: 'A Whirlpool Shield keeps your boat safe from the next whirlpool.' })
];

export const RACE_KEY: readonly KeyItem[] = [
  row('star', SPACE_PICTURE.star, 'Star', { text: 'Land on a star, and your boat zooms ahead 2 spaces.' }),
  row('rocket', SPACE_PICTURE.rocket, 'Rocket', { text: 'Land on a rocket, and your boat blasts ahead 3 spaces.' }),
  row('whirl', SPACE_PICTURE.whirl, 'Whirlpool', { text: 'Land on a whirlpool, and your boat goes back 1 space. A shield keeps it safe.' }),
  {
    ...row('box', SPACE_PICTURE.box, 'Mystery box', { text: 'Land on a mystery box, and it opens a surprise. It can be any of the five things inside.' }),
    inside: { label: 'Inside the mystery box', items: BOX_PRIZES }
  },
  row('streak', '🔥', 'Hot streak', { text: 'Get 3 right on the first try in a row, and your boat moves 2 more spaces.' }),
  row('finish', '🏁', 'Finish flag', { text: 'The first boat to reach the flag wins the race.' })
];
