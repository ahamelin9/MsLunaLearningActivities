import React from 'react';
import { Chip, Squishy, SquishyDots, type SquishyColour } from '@/components/kit';
import { SQUISHY_KINDS, coloursOf, shownColour, type SquishyKindDef } from '../squishies';
import type { SquishyKind } from '@/components/kit';
import styles from './ShelfRows.module.scss';

/** A dot's colour said by its place: usual, rare, super rare (its look). */
const COLOUR_SAID = ['its usual color', 'its rare color', 'super rare'];

/** The kinds six to a plank, as on the Squishies board. */
const ROWS = [SQUISHY_KINDS.slice(0, 6), SQUISHY_KINDS.slice(6, 12), SQUISHY_KINDS.slice(12)];

interface ShelfRowsProps {
  /** the squishies on the shelf, as saved ("kind:colour") */
  owned: string[];
  size: 64 | 96;
  /** the kind that wears "New" */
  picked?: SquishyKind;
  /** its tag's words, in place of "New" (GAME-12d: "Explorer") */
  pickedLabel?: string;
  /** every plank at 64 too, even on a portrait iPad (GAME-12d's panel; a done screen keeps one) */
  allPlanks?: boolean;
  /** the colour dots under each kind found (the shelf page) */
  dots?: boolean;
  /** the colour each kind shows, picked by its dots (DES-37; `shelfColours`) */
  chosen?: Record<string, string>;
  /** makes the dots pickable: a colour found tapped (DES-37) */
  onChoose?: (def: SquishyKindDef, colour: SquishyColour) => void;
  /** a squishy tapped: a found one squishes, one still to find wobbles */
  onTap: (def: SquishyKindDef, found: boolean) => void;
}

/**
 * The squishy shelf's planks (PRG-5a): each kind once, in the colour picked by
 * its dots, else the rarest found (DES-37); one still to find is a greyed
 * shape, or a "?" slot when it's a hard one. Luna's Squishy Shelf shows them
 * big with their colour dots, pickable, and a game's done screen small
 * (PRG-9). A plank is six equal columns that shrink with the shelf, so it fits
 * a narrow window or a zoomed-in one (DES-37).
 */
export const ShelfRows: React.FC<ShelfRowsProps> = ({ owned, size, picked, pickedLabel = 'New', allPlanks = false, dots = false, chosen = {}, onChoose, onTap }) => {
  /** the colours of a kind found */
  const found = (def: SquishyKindDef) => coloursOf(def.kind).filter(c => owned.includes(`${def.kind}:${c}`));
  // the plank a small shelf keeps on a portrait iPad: the one with the new squishy
  const newRow = Math.max(0, ROWS.findIndex(row => row.some(def => def.kind === picked)));

  return (
    <>
      {ROWS.map((row, r) => (
        <div key={r} className={styles.row} data-spare={size === 64 && !allPlanks && r !== newRow ? '' : undefined}>
          <div className={styles.kinds}>
            {row.map(def => {
              const colours = found(def);
              const has = colours.length > 0;
              const showing = has ? shownColour(def.kind, colours, chosen) : undefined;
              return (
                <span key={def.kind} className={styles.kind} data-size={size} data-shot="shelf-kind">
                  {has && picked === def.kind && (
                    <Chip variant="accent" className={styles.new}>
                      {pickedLabel}
                    </Chip>
                  )}
                  <Squishy
                    kind={def.kind}
                    colour={showing}
                    state={has ? 'found' : def.hard ? 'mystery' : 'ghost'}
                    size={size}
                    fit
                    onClick={() => onTap(def, has)}
                  />
                  {dots && (
                    <SquishyDots
                      className={has ? undefined : styles.noDots}
                      dots={coloursOf(def.kind).map((c, i) => (colours.includes(c) ? c : i === 0 ? 'grey' : '?'))}
                      label={`${def.name}: ${colours.length} of 3 colors found`}
                      picked={showing && coloursOf(def.kind).indexOf(showing)}
                      onPick={has && onChoose ? i => onChoose(def, coloursOf(def.kind)[i]) : undefined}
                      said={i => `Show ${def.name} in ${COLOUR_SAID[i]}`}
                    />
                  )}
                </span>
              );
            })}
          </div>
          <span className={styles.plank} aria-hidden="true" />
        </div>
      ))}
    </>
  );
};
