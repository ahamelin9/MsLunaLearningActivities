// LessonCard on the Kit page (DES-7c): done, up next (before and after it's
// started), locked, open (OPS-17), with no time (DES-13), just opened, done as a chip
// (CUR-28), and pressed. Tap a
// locked card to see it wobble.

import type { ReactNode } from 'react';
import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { LessonCard } from './LessonCard';

// a library grid column is about this wide (six across at 1180)
const Column = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'grid', width: 'calc(var(--space-16) * 2.75)' }}>{children}</div>
);

export default function LessonCardKit() {
  return (
    <>
      <Specimens title="States, as on the Library board">
        <Specimen label="done"><Column><LessonCard number={1} title="Sounds for M, S, B & T" state="done" minutes={4} /></Column></Specimen>
        <Specimen label="up next"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" minutes={5} /></Column></Specimen>
        <Specimen label="up next, started (2 of 4 rounds)"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" minutes={5} rounds={{ done: 2, total: 4 }} /></Column></Specimen>
        <Specimen label="up next, practiced (1 of 3 good plays)"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" minutes={5} practice={{ done: 1, goal: 3 }} /></Column></Specimen>
        <Specimen label="up next, practiced and started"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" minutes={5} rounds={{ done: 2, total: 5 }} practice={{ done: 2, goal: 3 }} /></Column></Specimen>
        <Specimen label="locked (tap it)"><Column><LessonCard number={3} title="Pet & Animal Words" state="locked" minutes={4} /></Column></Specimen>
        <Specimen label="open (Unlock all on, OPS-17)"><Column><LessonCard number={3} title="Pet & Animal Words" state="open" minutes={4} /></Column></Specimen>
      </Specimens>
      <Specimens title="No time yet: the library until PRG-6 measures them (DES-13)">
        <Specimen label="done"><Column><LessonCard number={1} title="Sounds for M, S, B & T" state="done" /></Column></Specimen>
        <Specimen label="up next"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" /></Column></Specimen>
        <Specimen label="locked"><Column><LessonCard number={3} title="Pet & Animal Words" state="locked" /></Column></Specimen>
      </Specimens>
      <Specimens title="Just opened: pops in once, then glows (reload to see it; none with reduced motion)">
        <Specimen label="up next, just opened"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" opened /></Column></Specimen>
      </Specimens>
      <Specimens title="Done, as a chip: a skill's lessons done, in a row of these over its cards (CUR-28)">
        <Specimen label="done, compact"><LessonCard compact number={7} title="Sight Words 7" state="done" minutes={4} /></Specimen>
        <Specimen label="done, compact, two digits"><LessonCard compact number={12} title="Sight Words 12" state="done" /></Specimen>
        <Specimen label="done, compact, pressed"><LessonCard compact number={7} title="Sight Words 7" state="done" data-state="pressed" /></Specimen>
      </Specimens>
      <Specimens title="Pressed">
        <Specimen label="done, pressed"><Column><LessonCard number={1} title="Sounds for M, S, B & T" state="done" minutes={4} data-state="pressed" /></Column></Specimen>
        <Specimen label="up next, pressed"><Column><LessonCard number={2} title="Find A, M, S & B" state="next" minutes={5} data-state="pressed" /></Column></Specimen>
        <Specimen label="locked, pressed: doesn't sink"><Column><LessonCard number={3} title="Pet & Animal Words" state="locked" minutes={4} data-state="pressed" /></Column></Specimen>
      </Specimens>
    </>
  );
}
