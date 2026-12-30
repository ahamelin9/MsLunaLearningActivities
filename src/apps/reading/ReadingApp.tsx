import React, { useMemo, useState } from 'react';
import type { GradeLevel } from '../../types/reading';
import type { UserProgress } from '../../types/user';
import type { AnyGameDef } from './engine/types';
import type { Difficulty } from './engine/content';
import { storageService } from '../../utils/storage';
import { AppHeader } from '@/components/os/AppHeader/AppHeader';
import { ChunkyButton } from '@/components/kit';
import { GRADES } from '@/data/readingCurriculum';
import { leaveTo, openScreen, replaceScreen } from '@/navigation/history';
import { addressOf, gameAt, useScreen } from '@/navigation/screens';
import { GradeSelect } from './pages/GradeSelect/GradeSelect';
import { Hub } from './pages/Hub/Hub';
import { Shelf } from './pages/Shelf/Shelf';
import { GameShell } from './engine/GameShell/GameShell';
import { lessonNumbers, lessonsFor, lessonStates, nextInSkill, type LessonState } from './engine/lessons';
import { gamesFor, surprisePick } from './games';

interface ReadingAppProps {
  progress: UserProgress;
  onReturnToHome: () => void;
  /** the header's gear; the grown-up gate comes with SET-1 */
  onOpenSettings: () => void;
  /** the header's stars open the Trophy room (DES-9b; PRG-5a moved it from the library's card) */
  onOpenTrophies: () => void;
  onGradeChange?: (grade: GradeLevel) => void;
}

/** How a game starts. An address opened any other way (Forward, a reload) starts on its start page. */
interface Start {
  id: string;
  autoStart: boolean;
  difficulty: Difficulty;
}

export const ReadingApp: React.FC<ReadingAppProps> = ({ progress, onReturnToHome, onOpenSettings, onOpenTrophies, onGradeChange }) => {
  // the address says which screen shows (DES-45): the library, the Squishy
  // Shelf (PRG-5a), a game or a lesson
  const screen = useScreen();
  const [isChangingGrade, setIsChangingGrade] = useState(false);
  // Luna greets the child only when the library opens from the home screen
  // (DES-21): after Grade Select she has just said "Let's start …!", and back
  // from a game she has been talking all along
  const [greet, setGreet] = useState(true);
  // the lesson that just opened, so its card pops in back on the library
  // (DES-13): the lesson states as a game starts, compared as it ends
  const [statesBefore, setStatesBefore] = useState<LessonState[]>([]);
  const [opened, setOpened] = useState<string | null>(null);

  const currentGrade = progress.selectedGrade;
  const lessons = useMemo(() => (currentGrade ? lessonsFor(currentGrade) : []), [currentGrade]);

  // how the game on its way starts, kept until its screen shows
  const [start, setStart] = useState<Start | null>(null);
  const [shown, setShown] = useState<{ address: string; start: Start | null }>({ address: '', start: null });

  // another screen shows, whichever way it was reached: our own buttons, or
  // the browser's Back and Forward (DES-45)
  const address = screen.id ? `${screen.at}/${screen.id}` : screen.at;
  if (shown.address !== address) {
    setShown({ address, start: start?.id === screen.id ? start : null });
    setStart(null);
    const now = lessonStates(lessons, progress.completedLessons);
    if (screen.id) {
      setStatesBefore(now);
      setOpened(null);
    } else if (/^(game|lesson)/.test(shown.address)) {
      // back from it, a lesson it opened pops in on the library (DES-13)
      const i = now.findIndex((state, n) => state !== 'locked' && statesBefore[n] === 'locked');
      setOpened(i >= 0 ? lessons[i].id : null);
    }
    if (shown.address !== '') setGreet(false);
  }

  const handleSelectGrade = (grade: GradeLevel) => {
    storageService.setGrade(grade);
    onGradeChange?.(grade);
    setGreet(false);
    setIsChangingGrade(false);
  };

  /** Opens a game from the library, or in the place of the one just played. */
  const begin = (game: AnyGameDef, autoStart: boolean, difficulty: Difficulty) => {
    setStart({ id: game.id, autoStart, difficulty });
    if (screen.id) replaceScreen(addressOf(game));
    else openScreen(addressOf(game));
  };

  // the done screen's "Another game": Luna picks one of this grade's others
  // (GAME-11), and it starts at once
  const anotherGame = (excludeId: string) => {
    if (!currentGrade) return;
    const game = surprisePick(progress.gamePlays || {}, currentGrade, excludeId);
    if (!game) return;
    const roll = Math.random();
    const difficulty: Difficulty = roll < 0.25 ? 1 : roll > 0.85 ? 3 : 2;

    begin(game, true, difficulty);
  };

  const dialOf = (id: string): Difficulty => progress.gameDifficulty?.[id] ?? 2;
  // a game opens on the dial last picked for it, or "Just right" (LVL-2);
  // "Another game" above rolls its own and doesn't change it
  const play = (game: AnyGameDef) => begin(game, false, dialOf(game.id));

  // View 1: a lesson or a mini-game, both run by the same shell, which has its own header
  const game = screen.at === 'lesson' ? lessons.find(l => l.id === screen.id) : screen.at === 'game' ? gameAt(screen.id) : undefined;
  if (game && currentGrade) {
    const { autoStart, difficulty } = shown.start ?? { autoStart: false, difficulty: dialOf(game.id) };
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
        key={game.id}
        game={game}
        grade={currentGrade}
        progress={progress}
        autoStart={autoStart}
        startDifficulty={difficulty}
        // its number in its skill (CUR-11)
        lessonNumber={game.lesson ? lessonNumbers(lessons)[at] : undefined}
        lessons={game.lesson ? lessons : undefined}
        // the lesson up next, left part-way, picks up where it was (PRG-8)
        resume={game.lesson && !progress.completedLessons.includes(game.lesson.id) ? progress.partway?.[game.lesson.id] : undefined}
        onExit={() => leaveTo('/library')}
        onSeeShelf={() => replaceScreen('/shelf')}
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
  if (screen.at === 'shelf') {
    return <Shelf progress={progress} onBack={() => leaveTo('/library')} />;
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
        onOpenShelf={() => openScreen('/shelf')}
      />
    </>
  );
};
