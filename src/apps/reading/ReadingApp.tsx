import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { GradeLevel } from '../../types/reading';
import type { UserProgress } from '../../types/user';
import type { AnyGameDef } from './engine/types';
import type { Difficulty } from './engine/content';
import { storageService } from '../../utils/storage';
import { AppHeader } from '@/components/os/AppHeader/AppHeader';
import { ChunkyButton } from '@/components/kit';
import { GRADES } from '@/data/readingCurriculum';
import { GradeSelect } from './pages/GradeSelect/GradeSelect';
import { Hub } from './pages/Hub/Hub';
import { Shelf } from './pages/Shelf/Shelf';
import { GameShell } from './engine/GameShell/GameShell';
import { lessonNumbers, lessonsFor, lessonStates, nextInSkill, type LessonState } from './engine/lessons';
import { gamesFor, getGame, surprisePick } from './games';

interface ReadingAppProps {
  progress: UserProgress;
  onReturnToHome: () => void;
  /** the header's gear; the grown-up gate comes with SET-1 */
  onOpenSettings: () => void;
  /** the header's stars open the Trophy room (DES-9b; PRG-5a moved it from the library's card) */
  onOpenTrophies: () => void;
  onGradeChange?: (grade: GradeLevel) => void;
}

interface ActiveGame {
  game: AnyGameDef;
  autoStart: boolean;
  difficulty: Difficulty;
}

export const ReadingApp: React.FC<ReadingAppProps> = ({ progress, onReturnToHome, onOpenSettings, onOpenTrophies, onGradeChange }) => {
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(null);
  const [isChangingGrade, setIsChangingGrade] = useState(false);
  // Luna's Squishy Shelf (PRG-5a), from the library's card or a done screen
  const [onShelf, setOnShelf] = useState(false);
  // Luna greets the child only when the library opens from the home screen
  // (DES-21): after Grade Select she has just said "Let's start …!", and back
  // from a game she has been talking all along
  const [greet, setGreet] = useState(true);
  // the lesson that just opened, so its card pops in back on the library
  // (DES-13): the lesson states as a game starts, compared as it ends
  const statesBefore = useRef<LessonState[]>([]);
  const [opened, setOpened] = useState<string | null>(null);

  const currentGrade = progress.selectedGrade;
  const lessons = useMemo(() => (currentGrade ? lessonsFor(currentGrade) : []), [currentGrade]);

  // straight to a game, `/?game=sentence-bakery`, one still being built too
  // (src/dev/unfinished.ts): dev only, so the production build drops it
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const id = new URLSearchParams(location.search).get('game');
    if (!id) return;
    void import('@/dev/unfinished').then(({ UNFINISHED }) => {
      const game = getGame(id) ?? UNFINISHED.find(g => g.id === id);
      if (game) setActiveGame({ game, autoStart: false, difficulty: 2 });
    });
  }, []);

  const handleSelectGrade = (grade: GradeLevel) => {
    storageService.setGrade(grade);
    onGradeChange?.(grade);
    setGreet(false);
    setIsChangingGrade(false);
  };

  const begin = (active: ActiveGame) => {
    statesBefore.current = lessonStates(lessons, progress.completedLessons);
    setOpened(null);
    setActiveGame(active);
  };

  // the done screen's "Another game": Luna picks one of this grade's others
  // (GAME-11), and it starts at once
  const anotherGame = (excludeId: string) => {
    if (!currentGrade) return;
    const game = surprisePick(progress.gamePlays || {}, currentGrade, excludeId);
    if (!game) return;
    const roll = Math.random();
    const difficulty: Difficulty = roll < 0.25 ? 1 : roll > 0.85 ? 3 : 2;

    begin({ game, autoStart: true, difficulty });
  };

  // a game opens on the dial last picked for it, or "Just right" (LVL-2);
  // "Another game" above rolls its own and doesn't change it
  const play = (game: AnyGameDef) =>
    begin({ game, autoStart: false, difficulty: progress.gameDifficulty?.[game.id] ?? 2 });

  // back to the library, where a lesson this one opened pops in (DES-13)
  const leaveGame = () => {
    const now = lessonStates(lessons, progress.completedLessons);
    const i = now.findIndex((state, n) => state !== 'locked' && statesBefore.current[n] === 'locked');
    setOpened(i >= 0 ? lessons[i].id : null);
    setGreet(false);
    setActiveGame(null);
  };

  // View 1: a lesson or a mini-game, both run by the same shell, which has its own header
  if (activeGame && currentGrade) {
    const { game } = activeGame;
    // a finished lesson leads on to the next one in its skill, if it's open
    // (PRG-7, CUR-11); a game to one Luna picks
    const at = lessons.findIndex(l => l.id === game.id);
    const next = game.lesson ? nextInSkill(lessons, at) : -1;
    const nextOpen = next >= 0 && lessonStates(lessons, progress.completedLessons, progress.settings.unlockAll)[next] !== 'locked';
    const nextLesson = nextOpen ? lessons[next] : undefined;
    // "Another game" only when the grade has another game to pick (GAME-11)
    const hasAnother = gamesFor(currentGrade).some(g => g.id !== game.id);
    return (
      <GameShell
        key={`${game.id}-${activeGame.autoStart}-${activeGame.difficulty}`}
        game={game}
        grade={currentGrade}
        progress={progress}
        autoStart={activeGame.autoStart}
        startDifficulty={activeGame.difficulty}
        // its number in its skill (CUR-11)
        lessonNumber={game.lesson ? lessonNumbers(lessons)[at] : undefined}
        lessons={game.lesson ? lessons : undefined}
        // the lesson up next, left part-way, picks up where it was (PRG-8)
        resume={game.lesson && !progress.completedLessons.includes(game.lesson.id) ? progress.partway?.[game.lesson.id] : undefined}
        onExit={leaveGame}
        onSeeShelf={() => {
          leaveGame();
          setOnShelf(true);
        }}
        onPlayAnother={
          game.lesson ? (nextLesson ? () => play(nextLesson) : undefined) : hasAnother ? () => anotherGame(game.id) : undefined
        }
        playAnotherLabel={game.lesson ? 'Next lesson' : 'Another game'}
      />
    );
  }

  // the one header (DES-8): home, where you are, stars, the grown-ups' gear.
  // In the library the grade sits by the title, and it changes the grade
  // (DES-21): the teacher swaps grades as her groups come and go. The gear and
  // the grade are behind the grown-up gate, a 1.5s press and hold (SET-1)
  const gradeButton = (grade: string) => (
    <ChunkyButton aria-label={`Change grade: ${grade}`} data-shot="change-grade" onHold={() => setIsChangingGrade(true)}>
      {grade}
    </ChunkyButton>
  );
  const header = (grade?: string) => (
    <AppHeader back="home" onBack={onReturnToHome} title="Luna’s Library" beside={grade && gradeButton(grade)}>
      {/* the stars open the Trophy room, a button like the grade beside the
          title: the Squishy Shelf card it lived on has no room for it (PRG-5a) */}
      <ChunkyButton icon="star" aria-label={`My trophies: ${progress.totalStars} stars`} onClick={onOpenTrophies} data-shot="open-trophies">
        {progress.totalStars}
      </ChunkyButton>
      <ChunkyButton variant="icon" icon="apple" aria-label="Grown-ups: Teacher’s corner" data-shot="open-settings" onHold={onOpenSettings} />
    </AppHeader>
  );

  // View 2: pick a grade: the first time, and from the library's grade button
  if (!currentGrade || isChangingGrade) {
    return (
      <>
        {header()}
        <GradeSelect currentGrade={currentGrade} onSelectGrade={handleSelectGrade} />
      </>
    );
  }

  // View 3: Luna's Squishy Shelf (PRG-5a), with its own header back to the library
  if (onShelf) {
    return <Shelf progress={progress} onBack={() => setOnShelf(false)} />;
  }

  // View 4: Luna's library
  const gradeTitle = (GRADES.find(g => g.id === currentGrade) ?? GRADES[0]).title;
  return (
    <>
      {header(gradeTitle)}
      <Hub
        grade={currentGrade}
        opened={opened}
        progress={progress}
        lessons={lessons}
        greet={greet}
        onPlayGame={play}
        onOpenShelf={() => {
          setGreet(false);
          setOnShelf(true);
        }}
      />
    </>
  );
};
