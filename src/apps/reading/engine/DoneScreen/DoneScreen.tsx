import React, { useEffect, useRef, useState } from 'react';
import type { AnyGameDef } from '../types';
import { ODDS, SQUISHY_KINDS, kindsFound, type SquishyAward } from '../squishies';
import { ShelfRows } from '../ShelfRows/ShelfRows';
import { useFirstSqueeze } from '../firstSqueeze';
import type { TimeStar } from '../stars';
import { LEARN_RULE, goodPlayNeeds, type PlayOutcome } from '../practice';
import { soundManager } from '@/utils/audio';
import { pronunciation } from '@/utils/pronunciation';
import { afterMotion } from '@/utils/motion';
import { Chip, ChunkyButton, Icon, Luna, MilestoneMoon, PaperCard, Petals, ProgressBar, Squishy, StarRow } from '@/components/kit';
import { minutesOf } from '@/utils/storage';
import styles from './DoneScreen.module.scss';

/** A finished lesson's place on the path, as the result is saved. */
export interface LessonPath {
  /** lessons done in this grade, this one included once it's saved */
  done: number;
  total: number;
  /** the lesson that finishing this one opened, if any */
  opened?: number;
}

interface DoneScreenProps {
  game: AnyGameDef;
  /** `firstTry`: the rounds answered right the first time, which the stars count (PRG-1) */
  award: {
    squishy: SquishyAward | null;
    stars: number;
    timeStar: TimeStar;
    firstTry: number;
    seconds: number;
    estimate: number;
    /** where a lesson's practice stands, this play included (CUR-6) */
    practice?: PlayOutcome;
  } | null;
  /** a lesson's bar and the lesson it opened; left out for a game */
  path?: LessonPath;
  onPlayAgain: () => void;
  /** the second button; left out, it isn't shown */
  onPlayAnother?: () => void;
  /** what that button says: "Another game", or "Next lesson" */
  playAnotherLabel: string;
  /** "See my shelf" (PRG-5a); left out, it isn't shown */
  onSeeShelf?: () => void;
  /** the squishies on the shelf, this play's included: a game's done screen shows them (PRG-9) */
  owned?: string[];
  /** the colour each kind shows on the shelf (DES-37) */
  chosen?: Record<string, string>;
  /** Luna, tapped: her line again */
  onLuna: () => void;
  /** a milestone's visit (DES-17): the moon's line, while she's here */
  moon?: string | null;
  /** the moon has gone: Luna may talk again */
  onMoonGone?: () => void;
  /**
   * A game's own done screen (GAME-10a: the race's podium), in place of the
   * mark and the first-try line; the stars stay under it
   */
  summary?: React.ReactNode;
  /** what to look at again, from the game (GAME-10a), in place of the time and the shelf */
  review?: React.ReactNode;
  /**
   * a game with its own start screen: "Race again" (onPlayAgain) and back to
   * change it; `next` plays on with a new setup, and leads ("Go to the next
   * world", GAME-12a)
   */
  again?: { same: string; change: string; onChange: () => void; next?: { label: string; onClick: () => void } };
}

/** However her clip goes (the voice off, a slow start), she leaves by now. */
const MOON_WAIT_MS = 3000;
const MOON_STAY_MAX_MS = 9000;

/**
 * The milestone moon's visit (DES-17): she glides in from the top corner, says
 * her line, and glides back out once it ends, about 3 seconds in all. She
 * never takes a tap. Under reduced motion she appears and goes without
 * gliding.
 */
function MoonVisit({ line, onGone, beside }: { line: string; onGone: () => void; beside?: boolean }) {
  const [leaving, setLeaving] = useState(false);
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  });

  useEffect(() => {
    const cancels: (() => void)[] = [];
    let left = false;
    let started = false;
    const leave = () => {
      if (left) return;
      left = true;
      setLeaving(true);
      cancels.push(afterMotion('enter', () => gone.current()));
    };
    // she speaks once she has arrived, and leaves a beat after her clip ends
    cancels.push(afterMotion('celebrate', () => soundManager.speak(line)));
    cancels.push(
      pronunciation.onSpeaking(on => {
        if (on) started = true;
        else if (started) cancels.push(afterMotion('emphasis', leave));
      })
    );
    const waited = window.setTimeout(() => {
      if (!started) leave();
    }, MOON_WAIT_MS);
    const most = window.setTimeout(leave, MOON_STAY_MAX_MS);
    return () => {
      cancels.forEach(cancel => cancel());
      window.clearTimeout(waited);
      window.clearTimeout(most);
    };
  }, [line]);

  return (
    <span className={styles.moon} data-shot="moon-visit" data-place={beside ? 'beside' : undefined} data-state={leaving ? 'leaving' : 'here'}>
      <MilestoneMoon mood="cheer" size={beside ? 128 : 160} />
    </span>
  );
}

/** The mark's words: what this play did for a lesson (CUR-6), or a game's. */
const TITLES = {
  learned: 'Lesson learned!',
  movedOn: 'Lesson done!',
  practice: 'Nice practice!',
  done: 'Lesson done!'
} as const;

/**
 * The screen at the end of a game or lesson (DES-22d), as on the round 2 Done
 * board, from the kit. On the left, the "Lesson done!" mark (tap it to see it
 * pop again), the stars and Luna cheering in the corner; on the right, how
 * long it took (PRG-6), a lesson's practice (CUR-6), its bar moving on and the
 * lesson it opened, a new squishy for the shelf (PRG-5a) and what next, leading
 * back into practice until it's learned. Petals drift down once it
 * has arrived, as after a won round (DES-11). For a big milestone the moon
 * visits (DES-17).
 * GameShell saves the result and has Luna say her line; the header is the
 * shell's.
 */
export const DoneScreen: React.FC<DoneScreenProps> = ({
  game,
  award,
  path,
  onPlayAgain,
  onPlayAnother,
  playAnotherLabel,
  onSeeShelf,
  owned,
  chosen,
  onLuna,
  moon,
  onMoonGone,
  summary,
  review,
  again
}) => {
  // each tap on the mark pops it again
  const [pops, setPops] = useState(0);
  // the new squishy and the shelf's speak on their first squeeze, and once
  // between them for the same line (BUG-30); later squeezes only squish
  const firstSqueeze = useFirstSqueeze();
  const speakOnce = (line: string) => firstSqueeze(line, () => soundManager.speak(line));
  const stars = Math.max(0, Math.min(3, award?.stars ?? 1)) as 0 | 1 | 2 | 3;
  const squishy = award?.squishy ?? null;
  const practice = award?.practice;
  const practicing = practice?.stage === 'practice';

  return (
    <div className={styles.screen} data-shot="shell-reward">
      <PaperCard variant="lifted" className={styles.panel} data-own={summary ? 'summary' : undefined}>
        {/* ---- the lesson is done ---- */}
        <div className={styles.done}>
          {summary ? (
            // a game's own (GAME-10a), with the stars it earned under it
            <>
              <div className={styles.summary}>{summary}</div>
              <StarRow earned={stars} size={96} animate />
            </>
          ) : (
          <>
          {/* the mark and the title stand on the arch, which ends just under the title */}
          <div className={styles.crest}>
            <button
              type="button"
              className={styles.mark}
              aria-label="See it again"
              onClick={() => {
                soundManager.playPop();
                setPops(n => n + 1);
              }}
            >
              <span key={pops} className={styles.medal}>
                <Icon name="check" size={96} />
              </span>
            </button>
            <h2 className={styles.title}>{practice ? TITLES[practice.stage] : 'All done!'}</h2>
          </div>
          <StarRow earned={stars} size={96} animate />
          <p className={styles.solved}>
            {award?.firstTry ?? 0} of {game.roundsPerPlay} first try
          </p>
          {/* what time did to the stars, in kid words (PRG-10) */}
          {award?.timeStar === 'quick' && (
            <span data-shot="done-time-star">
              <Chip variant="took" icon="sparkle">Quick and careful: a star!</Chip>
            </span>
          )}
          {award?.timeStar === 'slow' && (
            <span data-shot="done-time-star">
              <Chip variant="time" icon="clock">A very long time: one star less</Chip>
            </span>
          )}
          </>
          )}
          {/* while the moon visits, only she talks: Luna watches, mouth still (DES-17) */}
          <span className={styles.luna} data-shot="done-luna">
            <Luna mood="cheer" size={96} onClick={onLuna} label="Hear Ms. Luna again" talking={moon ? false : undefined} />
          </span>
          {/* a game's right side is full (its shelf, or its list and more buttons),
              so the moon visits beside Luna (BUG-41); a lesson's has room */}
          {moon && !game.lesson && <MoonVisit line={moon} onGone={() => onMoonGone?.()} beside />}
        </div>

        {/* ---- the path, the reward, what next ---- */}
        <div className={styles.next} data-shelf={(!path && !review && owned) ? 'shown' : undefined}>
          {/* how long it took, beside "about N min" from before (PRG-6, the Done board) */}
          {review}

          {award && !review && (
            <section className={styles.lessons} data-shot="done-time">
              <h3 className={styles.label}>Time</h3>
              <span className={styles.times}>
                <Chip variant="took" icon="clock">
                  You took {minutesOf(award.seconds)} {minutesOf(award.seconds) === 1 ? 'minute' : 'minutes'}
                </Chip>
                <Chip variant="time">
                  this {game.lesson ? 'lesson' : 'game'} is about {award.estimate} min
                </Chip>
              </span>
            </section>
          )}

          {/* how far along the practice is (CUR-6): gone once it's done */}
          {practicing && (
            <section className={styles.lessons} data-shot="done-practice">
              <h3 className={styles.label}>Practice</h3>
              <ProgressBar done={practice.goodPlays} total={LEARN_RULE.goodPlays} noun="good plays" />
              {!practice.good && (
                <Chip variant="time" icon="sparkle" className={styles.opened}>
                  A good play is {goodPlayNeeds(game.roundsPerPlay)} of {game.roundsPerPlay} first try
                </Chip>
              )}
            </section>
          )}

          {path && (
            <section className={styles.lessons}>
              <h3 className={styles.label}>Your lessons</h3>
              <ProgressBar done={path.done} total={path.total} />
              {path.opened && (
                <Chip variant="accent" icon="unlock" className={styles.opened}>
                  Lesson {path.opened} is open now
                </Chip>
              )}
            </section>
          )}

          {/* as on the Done board: the new squishy, drawn, its name, and a
              rare or super-rare tag that shimmers (PRG-5a) */}
          {squishy && (
            <PaperCard variant="reward" className={styles.reward} data-shot="done-squishy">
              <Squishy
                kind={squishy.kind}
                colour={squishy.colour}
                size={96}
                label={`${squishy.name}: hear Ms. Luna`}
                onClick={() => speakOnce(squishy.line)}
              />
              <span className={styles.rewardWords}>
                <span className={styles.rewardLabel}>{game.squishyLabel ?? 'New squishy for your shelf'}</span>
                {/* the tag beside the name, and a note of one line: a rare one is
                    hardly taller, so the buttons stay on the screen (BUG-40) */}
                <span className={styles.rewardTitle}>
                  <strong className={styles.rewardName}>{squishy.name}</strong>
                  {squishy.rarity !== 'usual' && (
                    <Chip variant={squishy.rarity} icon="sparkle" shimmer>
                      {squishy.rarity === 'rare' ? `Rare color: ${squishy.colour}` : `Super rare: ${squishy.look}`}!
                    </Chip>
                  )}
                </span>
                <span className={styles.rewardNote}>
                  {squishy.rarity === 'rare' && `Only about 1 in ${Math.round(1 / ODDS.rare)}! `}
                  {squishy.rarity === 'super-rare' && `Only about 1 in ${Math.round(1 / ODDS.superRare)}! `}
                  Tap it to squish.
                </span>
              </span>
            </PaperCard>
          )}

          {/* a game has no lesson bar, so its right half shows the squishy
              shelf, with the one just won picked out (PRG-9) */}
          {!path && !review && owned && (
            <section className={styles.lessons} data-shot="done-shelf">
              <h3 className={styles.label}>
                Your squishy shelf · {kindsFound(owned)} of {SQUISHY_KINDS.length}
              </h3>
              <div className={styles.shelf}>
                <ShelfRows
                  owned={owned}
                  chosen={chosen}
                  size={64}
                  picked={squishy?.kind}
                  onTap={(def, found) => speakOnce(found ? def.line : def.hint)}
                />
              </div>
            </section>
          )}

          <div className={styles.actions} data-own={again ? 'again' : undefined}>
            {again?.next && (
              <ChunkyButton variant="action" size={64} iconAfter="arrow-right" data-shot="next-setup" onClick={again.next.onClick}>
                {again.next.label}
              </ChunkyButton>
            )}
            <ChunkyButton
              variant={again?.next ? 'secondary' : 'action'}
              size={64}
              icon="replay"
              data-shot="play-again"
              onClick={onPlayAgain}
            >
              {again ? again.same : practicing ? 'Practice again' : 'Play again'}
            </ChunkyButton>
            {again && (
              <ChunkyButton size={64} icon="arrow-left" data-shot="change-setup" onClick={again.onChange}>
                {again.change}
              </ChunkyButton>
            )}
            {onPlayAnother && (
              <ChunkyButton
                size={64}
                icon={game.lesson ? undefined : 'dice'}
                iconAfter={game.lesson ? 'arrow-right' : undefined}
                onClick={onPlayAnother}
              >
                {playAnotherLabel}
              </ChunkyButton>
            )}
            {onSeeShelf && (
              <ChunkyButton variant="quiet" size={64} onClick={onSeeShelf} data-shot="see-shelf">
                See my shelf
              </ChunkyButton>
            )}
            {/* back to the library is the header's Library (DES-8) */}
          </div>
        </div>
      </PaperCard>

      {/* as on the Done board: the same petals as a won round, once the
          screen has arrived; they never take a tap */}
      <Petals delayed />

      {moon && game.lesson && <MoonVisit line={moon} onGone={() => onMoonGone?.()} />}
    </div>
  );
};
