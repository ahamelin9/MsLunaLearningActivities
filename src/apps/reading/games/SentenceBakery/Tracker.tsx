import React from 'react';
import { StepTracker, type TrackerStep } from '@/components/kit';
import { PartPicture } from './Part/Part';

/** Build & fix's steps, in order; 3 is all of them done. */
export type FixStep = 0 | 1 | 2 | 3;
/** The capital's and the end mark's steps are in their own colours (GAME-23h). */
const STEPS: readonly TrackerStep[] = [
  { name: 'Words', picture: '1 2 3' },
  { name: 'Capital', picture: <PartPicture part="capital" />, colour: 'blue' },
  { name: 'End mark', picture: <PartPicture part="end" />, colour: 'orange' }
];

/** Build & fix's step tracker (GAME-23d), the kit's since GAME-22e. */
export const Tracker: React.FC<{ step: FixStep }> = ({ step }) => <StepTracker steps={STEPS} at={step} data-shot="bakery-tracker" />;
