import type { KeyItem } from '@/components/kit';
import { Car, Ticket } from './Train';
import { CARS } from './cars';

/**
 * Comma Train's power-up key (GAME-17): a ticket and a new car, drawn as the
 * train draws them. Each line is said whole in Luna's voice when its row is
 * tapped, so it's a `{ text }` part for the voice render. The numbers are
 * the game's (ticketsFor, TICKETS_PER_CAR): powerup-key-check reads them
 * there and fails a line that says otherwise.
 */
const row = (id: string, picture: KeyItem['picture'], name: string, said: { text: string }): KeyItem => ({ id, picture, name, line: said.text });

export const TRAIN_KEY: readonly KeyItem[] = [
  row('ticket', <Ticket state="won" size="fit" />, 'Tickets', {
    text: 'Fix a sentence on the first try for 2 tickets, or on the second try for 1 ticket.'
  }),
  row(
    'car',
    <Car tint={CARS[1].tint} data-size="mini">
      {CARS[1].emoji}
    </Car>,
    'New car',
    { text: 'Every 10 tickets the class wins, a new car joins the class train.' }
  )
];
