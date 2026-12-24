import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GradeLevel } from '@/types/reading';
import type { UserProgress } from '@/types/user';
import type { AnyGameDef } from '../../engine/types';
import { gamesFor } from '../../games';
import { ChunkyButton, LessonCard, Luna, PaperCard, ProgressBar, SkillCard, Squishy, Tile } from '@/components/kit';
import { greeting, type LunaLine, type LunaMood } from '../../engine/luna';
import { SQUISHY_KINDS, kindDef, kindsFound, parseSquishy, shelfShown } from '../../engine/squishies';
import { useFirstSqueeze } from '../../engine/firstSqueeze';
import { soundManager } from '@/utils/audio';
import { pronunciation } from '@/utils/pronunciation';
import { minutesOf, storageService } from '@/utils/storage';
import { estimateMinutes } from '../../engine/times';
import { warmReadingVoice } from '../../engine/warmup';
import { FINISH_FIRST, lessonNumbers, lessonStates, skillLessons } from '../../engine/lessons';
import { bucketsFor } from '../../engine/buckets';
import { LEARN_RULE } from '../../engine/practice';
import { GAME_TINTS, GamePicture } from '../../games/shared/GamePicture/GamePicture';
import styles from './Hub.module.scss';

interface HubProps {
  grade: GradeLevel;
  progress: UserProgress;
  /** this grade's guided lessons, in teaching order (engine/lessons.ts) */
  lessons: AnyGameDef[];
  /** the lesson that just opened, back from finishing the one before: it pops in (DES-13) */
  opened?: string | null;
  /** say her greeting as the library opens: only when it opens from home (DES-21) */
  greet: boolean;
  onPlayGame: (game: AnyGameDef) => void;
  /** the Squishy Shelf card opens the shelf (PRG-5a) */
  onOpenShelf: () => void;
}

/** A squishy's size on the Squishy Shelf card's plank. */
const PLANK_SQUISHY = 64;
/** With fewer found than this, empty spots on the plank make it up. */
const PLANK_SPOTS = 3;

/** How many squishies fit on the plank, side by side; it follows a turn of the iPad (DES-44). */
function usePlankRoom() {
  const plankRef = useRef<HTMLSpanElement | null>(null);
  const [room, setRoom] = useState(1);
  useLayoutEffect(() => {
    const el = plankRef.current;
    if (!el) return;
    const measure = () => {
      const { paddingLeft, paddingRight, columnGap } = getComputedStyle(el);
      const gap = parseFloat(columnGap);
      const width = el.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      setRoom(Math.max(1, Math.floor((width + gap) / (PLANK_SQUISHY + gap))));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return { plankRef, room };
}

/**
 * Luna's library (DES-21), as on the round 2 Library board: the welcome row
 * (Luna, who says her greeting with no bubble; the Squishy Shelf card, PRG-5a;
 * the lessons done), the lessons in order on one
 * bar (DES-13: done, up next or locked, PRG-7), grouped by skill so the page
 * stays short (CUR-7: one SkillCard each, and the open skill's lessons), and
 * the Play Shelf, all from the kit. At 3rd & 4th (GAME-11) there are no
 * lessons: Luna and the Squishy Shelf, then the shelf of its own games.
 */
export const Hub: React.FC<HubProps> = ({
  grade,
  progress,
  lessons,
  opened = null,
  greet,
  onPlayGame,
  onOpenShelf
}) => {
  // her greeting for this visit: said as the library opens from home, and
  // again whenever she's tapped
  const [hello] = useState<LunaLine>(() => greeting());
  const [mood, setMood] = useState<LunaMood>(greet ? hello.mood : 'happy');

  // Get Luna's voice ready for this grade while the child is still choosing.
  useEffect(() => warmReadingVoice(grade), [grade]);
  // this grade's own games (GAME-11): 3rd & 4th has its own, and no lessons
  const games = gamesFor(grade);

  /** Luna says a line; her mouth follows the clip by itself (the kit's Luna, DES-15). */
  const speak = (line: LunaLine) => soundManager.speak(line.text.replace(/[…]/g, '...'));
  const say = (line: LunaLine) => {
    setMood(line.mood);
    speak(line);
  };
  // the Squishy Shelf card's squishies speak on their first squeeze (BUG-30)
  const firstSqueeze = useFirstSqueeze();

  // as the library opens (her mood already matches the line)
  useEffect(() => {
    if (greet) speak(hello);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hearAgain = () => {
    soundManager.playPop();
    say(hello);
  };

  const startGame = (game: AnyGameDef) => {
    soundManager.playPop();
    onPlayGame(game);
  };

  // each skill's lessons open in order (PRG-7, CUR-11): a locked one stays
  // shut, and Luna names the one up next in its skill, by its number there
  // with "Unlock all" on, the rest are open too (OPS-17)
  const states = lessonStates(lessons, progress.completedLessons, progress.settings.unlockAll);
  const numbers = lessonNumbers(lessons);
  const finishFirst = (i: number) => {
    const next = skillLessons(lessons, i).find(at => states[at] === 'next');
    const line = next === undefined ? undefined : FINISH_FIRST[numbers[next]];
    if (!line) return;
    setMood('happy');
    pronunciation.speakSequence([line]);
  };

  // the lessons by skill (CUR-7; engine/buckets.ts), each with the places of
  // its lessons in `lessons`. Every skill is open (CUR-11), and one says "Up
  // next": the first not finished. One skill's lessons show at a time: the
  // one holding a lesson that just opened, else the first not finished, or
  // the first once every lesson is done (Alex, 2026-11-08)
  const buckets = bucketsFor(grade).map(b => ({ ...b, at: b.lessons.map(({ lesson }) => lessons.findIndex(l => l.id === lesson.id)) }));
  const allDone = (at: number[]) => at.every(i => states[i] === 'done');
  const upNext = buckets.find(b => !allDone(b.at))?.id;
  const bucketState = (id: string, at: number[]) => (allDone(at) ? 'done' : id === upNext ? 'next' : 'started');
  const [openId, setOpenId] = useState(
    () => (buckets.find(b => b.at.some(i => lessons[i].id === opened)) ?? buckets.find(b => b.id === upNext) ?? buckets[0])?.id
  );
  const openBucket = buckets.find(b => b.id === openId);

  // a late lesson up next can sit below the fold, and it's what the child came for
  const lessonCards = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const next = lessonCards.current?.querySelector('[data-state~="next"]');
    if (next && next.getBoundingClientRect().bottom > window.innerHeight) next.scrollIntoView({ block: 'center' });
  }, []);

  // times (PRG-6): "took N min" on a lesson done (its last play), "about N
  // min" on the rest and on every game; a lesson done before times were
  // kept shows none
  const timeOf = (game: AnyGameDef, done: boolean) => {
    const times = progress.times?.[game.id];
    if (done) return times ? minutesOf(times.last) : undefined;
    return estimateMinutes(game, times);
  };
  const lessonsDone = states.filter(s => s === 'done').length;

  const voiceOn = progress.settings.speechEnabled;
  // the latest ones won, newest first, as many as fit on the plank (DES-44).
  // With "Unlock all" on, every squishy counts as found (OPS-17)
  const shelf = shelfShown(progress);
  const { plankRef, room } = usePlankRoom();
  const latest = shelf
    .slice(-room)
    .reverse()
    .map(parseSquishy)
    .filter(s => s !== null);

  return (
    <div className={styles.page} data-shot="hub">
      {/* ---- welcome: Luna, the Squishy Shelf and the lessons done ---- */}
      <div className={styles.welcome}>
        <span className={styles.luna}>
          <Luna mood={mood} size={108} float onClick={hearAgain} label={`Hear Ms. Luna: ${hello.text}`} />
          {/* she talks with no bubble; beside her, her voice switches off and on
              (Alex, 2026-10-12): the same setting as Settings' "Ms. Luna's voice".
              The games need her voice, so muting her is a grown-up's 1.5s press
              and hold (SET-2, the gate from SET-1); giving it back is one tap */}
          {voiceOn ? (
            <ChunkyButton
              variant="icon"
              icon="speaker"
              aria-label="Grown-ups: mute Ms. Luna"
              data-shot="luna-mute"
              holdNoteAt="start"
              onHold={() => {
                soundManager.playPop();
                storageService.updateSettings({ speechEnabled: false });
              }}
            />
          ) : (
            <ChunkyButton
              variant="icon"
              icon="mute"
              aria-label="Unmute Ms. Luna"
              data-shot="luna-mute"
              onClick={() => {
                soundManager.playPop();
                storageService.updateSettings({ speechEnabled: true });
              }}
            />
          )}
        </span>

        {/* the Squishy Shelf, as on the Library board (PRG-5a): the count, the
            latest on a plank, as many as fit, and the way to the shelf. The Trophy room
            opens from the stars in the header */}
        <PaperCard className={styles.tin} data-shot="hub-tin">
          <div className={styles.tinInside}>
            <span className={styles.tinName}>
              <span className={styles.tinTitle}>Squishy Shelf</span>
              <span className={styles.tinCount}>
                <strong>
                  {kindsFound(shelf)} of {SQUISHY_KINDS.length}
                </strong>{' '}
                found
              </span>
            </span>

            <span className={styles.shelf}>
              <span ref={plankRef} className={styles.squishies} data-shot="hub-plank">
                {latest.map(({ kind, colour }) => (
                  <Squishy
                    key={`${kind}:${colour}`}
                    kind={kind}
                    colour={colour}
                    size={PLANK_SQUISHY}
                    onClick={() => firstSqueeze(kindDef(kind).line, () => say({ text: kindDef(kind).line, mood: 'happy' }))}
                  />
                ))}
                {Array.from({ length: Math.max(0, Math.min(PLANK_SPOTS, room) - latest.length) }, (_, i) => (
                  <span key={i} className={styles.slot} aria-hidden="true" />
                ))}
              </span>
              <span className={styles.plank} aria-hidden="true" />
            </span>

            <ChunkyButton variant="icon" icon="chevron-right" aria-label="Open my squishy shelf" onClick={onOpenShelf} data-shot="open-shelf" />
          </div>
        </PaperCard>

        {/* the lessons done, all that's left of the Today card (the teacher,
            2026-12-21: no minutes); 3rd & 4th has no lessons, so no card */}
        {lessons.length > 0 && (
          <PaperCard className={styles.lessonsDone} data-shot="hub-lessons-done">
            <span className={styles.lessonsDoneLabel}>Lessons done</span>
            <span className={styles.lessonsDoneCount}>
              <strong>{lessonsDone}</strong> of {lessons.length}
            </span>
          </PaperCard>
        )}
      </div>

      {/* ---- the lessons come first, in order on one bar (DES-13) ---- */}
      {lessons.length > 0 && (
        <section className={styles.lessons}>
          <div className={styles.lessonsHead}>
            <h2 className={styles.heading}>Lessons</h2>
            <ProgressBar done={lessonsDone} total={lessons.length} className={styles.lessonsBar} />
          </div>
          {/* one card per skill, and the open skill's lessons in a tray in the
              row under it, its notch pointing up at it (CUR-7) */}
          <div className={styles.skills} data-open={buckets.findIndex(b => b.id === openId)}>
            {buckets.map(b => (
              <SkillCard
                key={b.id}
                data-shot="skill-card"
                icon={b.icon}
                name={b.name}
                done={b.at.filter(i => states[i] === 'done').length}
                total={b.at.length}
                state={bucketState(b.id, b.at)}
                open={b.id === openId}
                onClick={() => {
                  soundManager.playPop();
                  setOpenId(b.id);
                  // most children can't read its name yet, so Luna says it (CUR-10);
                  // nothing plays while she's muted
                  setMood('happy');
                  pronunciation.speakSequence([b.said]);
                }}
              />
            ))}
            {openBucket && (
              <div className={styles.tray} data-shot="skill-tray">
                <h3 className={styles.skillHeading}>
                  <span aria-hidden="true">{openBucket.icon}</span> {openBucket.name}{' '}
                  <span className={styles.count}>{openBucket.at.length === 1 ? '1 lesson' : `${openBucket.at.length} lessons`}</span>
                </h3>
                {/* the lessons done, as a row of number chips, so a skill of many
                    lessons stays short (CUR-28) */}
                {openBucket.at.some(i => states[i] === 'done') && (
                  <div className={styles.lessonChips}>
                    {openBucket.at
                      .filter(i => states[i] === 'done')
                      .map(i => (
                        <LessonCard
                          key={lessons[i].id}
                          compact
                          number={numbers[i]}
                          title={lessons[i].title}
                          state="done"
                          // not shown on the chip, but said in its label
                          minutes={timeOf(lessons[i], true)}
                          opened={lessons[i].id === opened}
                          data-shot="lesson-tile"
                          onClick={() => startGame(lessons[i])}
                        />
                      ))}
                  </div>
                )}
                <div className={styles.lessonCards} ref={lessonCards}>
                  {openBucket.at.filter(i => states[i] !== 'done').map(i => [lessons[i], i] as const).map(([lesson, i]) => (
                    <LessonCard
                      key={lesson.id}
                      number={numbers[i]}
                      title={lesson.title}
                      state={states[i]}
                      minutes={timeOf(lesson, states[i] === 'done')}
                      // up next (or open, OPS-17) and started: the thin rounds bar (PRG-8)
                      rounds={
                        states[i] !== 'locked' && progress.partway?.[lesson.id]
                          ? { done: progress.partway[lesson.id].won, total: lesson.roundsPerPlay }
                          : undefined
                      }
                      // how far along its practice is (CUR-6)
                      practice={{ done: progress.lessonPractice?.[lesson.id]?.good ?? 0, goal: LEARN_RULE.goodPlays }}
                      opened={lesson.id === opened}
                      data-shot="lesson-tile"
                      onClick={() => (states[i] === 'locked' ? finishFirst(i) : startGame(lesson))}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ---- the Play Shelf: this grade's games, every one the same size, each
          picture gently alive ---- */}
      <section className={styles.playShelf} data-shot="hub-rug">
        <h2 className={styles.heading}>
          The Play Shelf{' '}
          {games.length > 0 && <span className={styles.count}>{games.length === 1 ? '1 game' : `${games.length} games`}</span>}
        </h2>
        {/* a grade whose games are still to come (3rd & 4th before GAME-10):
            a quiet note, never seen by a class, as its games ship with it */}
        {games.length === 0 ? (
          <PaperCard variant="flat" className={styles.empty} data-shot="play-shelf-empty">
            New games are on their way.
          </PaperCard>
        ) : (
          <div className={styles.games}>
            {games.map(game => (
              <Tile
                key={game.id}
                name={game.title}
                tint={GAME_TINTS[game.shape]}
                picture={<GamePicture shape={game.shape} />}
                tag={game.tag}
                area={game.area}
                description={game.description?.[grade]}
                minutes={timeOf(game, false)}
                data-shot="game-tile"
                onClick={() => startGame(game)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
