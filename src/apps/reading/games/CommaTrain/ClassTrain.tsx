import React, { useEffect, useState } from 'react';
import { storageService } from '@/utils/storage';
import { soundManager } from '@/utils/audio';
import { cx } from '@/utils/cx';
import { ChunkyButton, Modal } from '@/components/kit';
import { CARS, SEASON_NAME, TICKETS_PER_CAR } from './cars';
import { carsOn, newTrain, trainSave, type TrainSave } from './save';
import { ALL_ABOARD, NEW_CAR, UNCOUPLE_ASK } from './lines';
import { Car, Engine, Ticket } from './Train';
import styles from './ClassTrain.module.scss';

/** The save, kept current as it changes (a round's tickets, Start a new train, Unlock all). */
function useTrainSave(): TrainSave {
  const [save, setSave] = useState(trainSave);
  useEffect(() => storageService.subscribe(() => setSave(trainSave())), []);
  return save;
}

/**
 * The 10 ticket spaces, the won ones filled: the tickets bar's, and a
 * round's top row (GAME-13f), where they line up over the sentences' dots.
 */
export const TicketSlots: React.FC<{ tickets: number; size?: 'fit'; className?: string }> = ({ tickets, size, className }) => (
  <span className={cx(styles.slots, className)} role="img" aria-label={`${tickets} of ${TICKETS_PER_CAR} tickets`}>
    {Array.from({ length: TICKETS_PER_CAR }, (_, i) => (
      <Ticket key={i} state={i < tickets ? 'won' : 'empty'} size={size} />
    ))}
  </span>
);

/** Every car on the train: the tickets wait, full, for the next season's car. */
export const everyCarOn = (save: TrainSave): boolean => carsOn(save).length >= CARS.length;
export const EVERY_CAR_ON = 'Every car is on your class train!';
/** The same, short, for a round's top row, so it fits beside the tickets as "5 of 10 tickets" does (GAME-13f). */
export const EVERY_CAR_ON_SHORT = 'Every car is on!';

/**
 * The tickets bar (GAME-13c), as hers: 10 ticket spaces, filled as tickets
 * are won, and how many more add a car. On the start screen and the end; a
 * round's top row has its own (CommaTrain.tsx).
 */
export const TicketsBar: React.FC = () => {
  const save = useTrainSave();
  return (
    <div className={styles.bar} data-shot="tickets-bar">
      <TicketSlots tickets={save.tickets} />
      <span className={styles.barNote}>
        {everyCarOn(save) ? EVERY_CAR_ON : `${save.tickets} of ${TICKETS_PER_CAR} tickets. ${TICKETS_PER_CAR} tickets add a new car to your class train!`}
      </span>
    </div>
  );
};

/**
 * The class train (GAME-13c), as hers: "Class train · 3 of 16 cars", the
 * engine and a spot for each car. [ours: on the start screen it's a strip of
 * small cars, the button that opens it full size, with each car's name,
 * the ones still to win grey "???", the seasonal ones marked, and Start a
 * new train, which asks first, as Word Quest's My Explorers.]
 */
export const ClassTrain: React.FC = () => {
  const save = useTrainSave();
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const on = carsOn(save);
  const count = `Class train · ${on.length} of ${CARS.length} cars`;
  const close = () => {
    setOpen(false);
    setAsking(false);
  };

  return (
    <>
      <ChunkyButton
        variant="secondary"
        className={styles.strip}
        data-shot="class-train"
        aria-label={`${count}. See your class train.`}
        onClick={() => {
          soundManager.playPop();
          setOpen(true);
        }}
      >
        <span className={styles.stripLabel}>{count}</span>
        <span className={styles.mini} aria-hidden="true">
          <Engine className={styles.miniEngine} />
          {CARS.map(car => {
            const has = on.includes(car.id);
            return (
              <Car key={car.id} tint={car.tint} data-size="mini" data-state={has ? undefined : 'empty'} data-shot="class-mini-car">
                {has ? car.emoji : '?'}
              </Car>
            );
          })}
        </span>
      </ChunkyButton>

      <Modal open={open} onClose={close} title={count} className={styles.panel} data-shot="class-train-panel">
        <div className={styles.full}>
          <span className={styles.spot}>
            <Engine className={styles.fullEngine} />
          </span>
          {CARS.map(car => {
            const has = on.includes(car.id);
            return (
              <span key={car.id} className={styles.spot} data-shot="class-car" data-won={has || undefined}>
                <Car tint={car.tint} data-size="full" data-state={has ? undefined : 'empty'}>
                  {has ? <span className={styles.emoji}>{car.emoji}</span> : '???'}
                </Car>
                <span className={styles.name}>{has ? car.name : car.season ? SEASON_NAME[car.season] : '???'}</span>
              </span>
            );
          })}
        </div>
        <div className={styles.over} data-shot="class-train-over">
          {asking ? (
            <>
              <p className={styles.ask}>{UNCOUPLE_ASK}</p>
              <span className={styles.buttons}>
                <ChunkyButton
                  data-shot="class-train-reset-yes"
                  onClick={() => {
                    soundManager.playLetterTap();
                    newTrain();
                    setAsking(false);
                  }}
                >
                  Yes, start over
                </ChunkyButton>
                <ChunkyButton variant="action" data-shot="class-train-reset-keep" onClick={() => setAsking(false)}>
                  Keep my train
                </ChunkyButton>
              </span>
            </>
          ) : (
            <>
              <p className={styles.note}>Your train and tickets are kept on this device.</p>
              <ChunkyButton variant="quiet" icon="replay" data-shot="class-train-reset" onClick={() => setAsking(true)}>
                Start a new train
              </ChunkyButton>
            </>
          )}
        </div>
      </Modal>
    </>
  );
};

/**
 * The new cars a round won (GAME-13c), as hers: one pop-up each, "A new car
 * joined your train!", the car and its name, the train's whistle, and "All
 * aboard!" for the next. On the end screen.
 */
export const NewCars: React.FC<{ ids: string[] }> = ({ ids }) => {
  const [shown, setShown] = useState(0);
  const car = CARS.find(c => c.id === ids[shown]);
  useEffect(() => {
    if (car) soundManager.playTrainWhistle();
  }, [car]);
  if (!car) return null;
  const next = () => setShown(n => n + 1);
  return (
    <Modal open onClose={next} title={NEW_CAR} className={styles.newCar} data-shot="new-car">
      <span className={styles.newCarArt}>
        <Car tint={car.tint} data-size="big">
          <span className={styles.emoji}>{car.emoji}</span>
        </Car>
        <strong className={styles.newCarName}>{car.name}</strong>
      </span>
      <ChunkyButton variant="action" size={64} data-shot="new-car-ok" onClick={next}>
        {ALL_ABOARD}
      </ChunkyButton>
    </Modal>
  );
};
