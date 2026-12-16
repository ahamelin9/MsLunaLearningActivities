import type { KeyItem } from '@/components/kit';
import { Landmark, LANDMARK_H, LANDMARK_W } from './Landmark';
import { StopMark } from './WorldMap';

/**
 * Word Quest's power-up key (GAME-17): a stop, the landmark and the stars,
 * drawn as the map draws them (the first world's landmark stands for all).
 * Each line is said whole in Luna's voice when its row is tapped, so it's a
 * `{ text }` part for the voice render. The numbers are the game's (STOPS,
 * tripStars): powerup-key-check reads them there and fails a line that says
 * otherwise.
 */
const row = (id: string, picture: KeyItem['picture'], name: string, said: { text: string }): KeyItem => ({ id, picture, name, line: said.text });

export const QUEST_KEY: readonly KeyItem[] = [
  row('stop', <StopMark />, 'Stop', { text: 'Get a question right, and your explorer walks on to the next stop.' }),
  row(
    'landmark',
    <svg viewBox={`0 0 ${LANDMARK_W} ${LANDMARK_H}`} aria-hidden="true">
      <Landmark id="tree" x={0} y={0} scale={1} reached={false} />
    </svg>,
    'Landmark',
    { text: 'The landmark is 8 stops away. Reach it to finish the trip.' }
  ),
  row('stars', '⭐', 'Stars', { text: 'Reach it in 8 questions for 3 stars, in 9 or 10 for 2 stars, or in 11 or 12 for 1 star.' })
];
