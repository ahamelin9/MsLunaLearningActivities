import React, { useMemo, useRef, useState } from 'react';
import type { UserProgress } from '@/types/user';
import type { GradeLevel } from '@/types/reading';
import type { GameDef } from '@/apps/reading/engine/types';
import { GAMES, gamesFor } from '@/apps/reading/games';
import { bucketsFor, lessonCovers, type Bucket } from '@/apps/reading/engine/buckets';
import { GRADES } from '@/data/readingCurriculum';
import { soundManager } from '@/utils/audio';
import { Chip, ChunkyButton, Highlight, holdsAll, ListRow, Modal, ProgressBar, searchWords, TextField } from '@/components/kit';
import styles from './CheatSheet.module.scss';

interface CheatSheetProps {
  open: boolean;
  progress: UserProgress;
  onBack: () => void;
  onClose: () => void;
}

// any game, any lesson: what the sidebar lists and the panel shows
type AnyGame = GameDef<unknown>;
type LessonItem = { grade: GradeLevel; bucket: Bucket; number: number; lesson: Bucket['lessons'][number]['lesson'] };
type Picked = { kind: 'game'; id: string } | { kind: 'lesson'; id: string; grade: GradeLevel };

const gradeTitle = (id: GradeLevel) => GRADES.find(g => g.id === id)?.title ?? id;
const gradesOf = (game: AnyGame) => game.grades.map(gradeTitle).join(', ');

// the words a search looks through: everything its row and its panel show
const gameText = (game: AnyGame) =>
  [game.title, game.tag, game.area, game.objective, gradesOf(game), ...Object.values(game.description ?? {})].join(' ');
const lessonText = (item: LessonItem) =>
  [item.lesson.title, lessonCovers(item.lesson), item.bucket.name, item.bucket.description, `Lesson ${item.number}`, gradeTitle(item.grade)].join(' ');

/**
 * The teacher's corner (CUR-8, DES-38): what every game and lesson teaches,
 * in its own wide window behind the grown-up gate (it opens from Settings'
 * "What they learn"), laid out as a Mac's settings: a sidebar to pick from
 * and a panel of the one picked. The sidebar has the grade at its top, then
 * the grade's games, then its lessons by skill, opening on the grade being
 * played. A search at the top looks through every grade, narrows the
 * sidebar to what holds all its words (each row saying its grade), and
 * marks the words wherever they show (Highlight). On a portrait iPad or a
 * phone the list comes first, and a row opens its panel, with a way back.
 * All of it comes from the lessons' and games' own data, so a new one shows
 * up by itself (cheatsheet-check.mjs, know-how). It names the letters and
 * words a lesson covers, which no child's screen does (heard, never shown).
 */
export const CheatSheet: React.FC<CheatSheetProps> = ({ open, progress, onBack, onClose }) => {
  const [grade, setGrade] = useState<GradeLevel>(progress.selectedGrade ?? GRADES[0].id);
  const [query, setQuery] = useState('');
  const words = searchWords(query);
  const searching = words.length > 0;
  // narrow screens show one side at a time: the list, or the panel
  const [view, setView] = useState<'list' | 'panel'>('list');
  // a new search starts the list at its top, where it says what it found
  const listRef = useRef<HTMLElement>(null);

  const allLessons = useMemo(
    () =>
      GRADES.flatMap(g =>
        bucketsFor(g.id).flatMap(bucket => bucket.lessons.map(({ number, lesson }) => ({ grade: g.id, bucket, number, lesson })))
      ),
    []
  );
  const firstOf = (id: GradeLevel): Picked => {
    const game = gamesFor(id)[0];
    if (game) return { kind: 'game', id: game.id };
    const lesson = allLessons.find(l => l.grade === id);
    return lesson ? { kind: 'lesson', id: lesson.lesson.id, grade: id } : { kind: 'game', id: GAMES[0].id };
  };
  const [picked, setPicked] = useState<Picked>(() => firstOf(grade));

  // what the sidebar lists: the grade's, or every grade's matches
  const games = searching ? GAMES.filter(g => holdsAll(gameText(g), words)) : gamesFor(grade);
  const lessons = searching ? allLessons.filter(l => holdsAll(lessonText(l), words)) : allLessons.filter(l => l.grade === grade);
  const found = games.length + lessons.length;

  // a search that leaves the picked one out shows its first match instead
  const shown: Picked =
    searching && !(picked.kind === 'game' ? games.some(g => g.id === picked.id) : lessons.some(l => l.lesson.id === picked.id && l.grade === picked.grade))
      ? games[0]
        ? { kind: 'game', id: games[0].id }
        : lessons[0]
          ? { kind: 'lesson', id: lessons[0].lesson.id, grade: lessons[0].grade }
          : picked
      : picked;

  const pick = (p: Picked) => {
    soundManager.playPop();
    setPicked(p);
    // one found in another grade takes the sidebar to its grade, for when
    // the search is cleared
    if (p.kind === 'lesson') setGrade(p.grade);
    const game = p.kind === 'game' ? GAMES.find(g => g.id === p.id) : undefined;
    if (game && !game.grades.includes(grade)) setGrade(game.grades[0]);
    setView('panel');
  };

  // the lessons listed, by skill, in their grade and path order
  const bySkill: { key: string; grade: GradeLevel; bucket: Bucket; items: LessonItem[] }[] = [];
  for (const item of lessons) {
    const key = `${item.grade}/${item.bucket.id}`;
    const group = bySkill.find(g => g.key === key);
    if (group) group.items.push(item);
    else bySkill.push({ key, grade: item.grade, bucket: item.bucket, items: [item] });
  }

  // a search that finds nothing leaves the panel empty
  const none = searching && found === 0;
  const shownGame = !none && shown.kind === 'game' ? GAMES.find(g => g.id === shown.id) : undefined;
  const shownLesson = !none && shown.kind === 'lesson' ? allLessons.find(l => l.lesson.id === shown.id && l.grade === shown.grade) : undefined;
  const mark = (text: string) => <Highlight text={text} find={words} />;

  return (
    <Modal open={open} onClose={onClose} onBack={onBack} title="What they learn" data-shot="teaches" className={styles.sheet}>
      <div className={styles.top}>
        <ChunkyButton icon="arrow-left" onClick={onBack} data-shot="sheet-back">
          Back
        </ChunkyButton>
        <TextField
          className={styles.search}
          label="Search every grade"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="a game, a lesson, a skill or a word"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setView('list');
            listRef.current?.scrollTo({ top: 0 });
          }}
          data-shot="sheet-search"
        />
      </div>

      <div className={styles.split} data-view={view}>
        <nav ref={listRef} className={styles.sidebar} aria-label="Games and lessons" data-shot="sheet-list">
          {searching ? (
            <p className={styles.found} data-shot="sheet-found" role="status">
              {found === 0 ? `Nothing found for “${query.trim()}”.` : `${found} found in all grades`}
            </p>
          ) : (
            <span className={styles.grades} role="group" aria-label="Grade">
              {GRADES.map(g => (
                <ChunkyButton
                  key={g.id}
                  aria-pressed={grade === g.id}
                  data-shot={`sheet-grade-${g.id}`}
                  onClick={() => {
                    soundManager.playPop();
                    setGrade(g.id);
                    setPicked(firstOf(g.id));
                  }}
                >
                  {g.title}
                </ChunkyButton>
              ))}
            </span>
          )}

          {games.length > 0 && (
            <section className={styles.group} data-shot="sheet-games">
              <h3 className={styles.groupName}>Games</h3>
              {games.map(game => (
                <ListRow
                  key={game.id}
                  icon={game.emoji}
                  label={mark(game.title)}
                  note={searching ? mark(gradesOf(game)) : undefined}
                  picked={shown.kind === 'game' && shown.id === game.id}
                  onClick={() => pick({ kind: 'game', id: game.id })}
                  data-shot="sheet-row"
                  data-game={game.id}
                />
              ))}
            </section>
          )}
          {/* a grade whose games are still to come */}
          {!searching && games.length === 0 && <p className={styles.found}>The games for {gradeTitle(grade)} are on their way.</p>}

          {bySkill.map(group => (
            <section key={group.key} className={styles.group} data-shot="sheet-skill" data-skill={group.bucket.id}>
              <h3 className={styles.groupName}>
                <span aria-hidden="true">{group.bucket.icon}</span> {mark(group.bucket.name)}
                {searching && <span className={styles.groupGrade}> · {gradeTitle(group.grade)}</span>}
              </h3>
              {group.items.map(item => (
                <ListRow
                  key={`${item.grade}/${item.lesson.id}`}
                  label={mark(item.lesson.title)}
                  note={mark(`Lesson ${item.number}`)}
                  picked={shown.kind === 'lesson' && shown.id === item.lesson.id && shown.grade === item.grade}
                  onClick={() => pick({ kind: 'lesson', id: item.lesson.id, grade: item.grade })}
                  data-shot="sheet-row"
                  data-lesson={item.lesson.id}
                  data-grade={item.grade}
                />
              ))}
            </section>
          ))}
        </nav>

        <article className={styles.panel} data-shot="sheet-panel" data-game={shownGame?.id} data-lesson={shownLesson?.lesson.id}>
          <ChunkyButton variant="quiet" icon="arrow-left" className={styles.toList} onClick={() => setView('list')} data-shot="sheet-to-list">
            All games and lessons
          </ChunkyButton>

          {shownGame && (
            <>
              <header className={styles.head}>
                <h3 className={styles.title}>
                  <span aria-hidden="true">{shownGame.emoji}</span> {mark(shownGame.title)}
                </h3>
                <span className={styles.chips}>
                  {shownGame.area && <Chip variant="area">{mark(shownGame.area)}</Chip>}
                  <Chip variant="skill">{mark(shownGame.tag)}</Chip>
                </span>
              </header>
              <section className={styles.part}>
                <h4 className={styles.partName}>What it practices</h4>
                <p className={styles.lead}>{mark(shownGame.objective)}</p>
              </section>
              <section className={styles.part}>
                <h4 className={styles.partName}>At each grade</h4>
                <table className={styles.table}>
                  <tbody>
                    {shownGame.grades.map(g => (
                      <tr key={g} data-grade={g}>
                        <th scope="row">{mark(gradeTitle(g))}</th>
                        <td>{mark(shownGame.description?.[g] ?? '')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {shownLesson && (
            <>
              <header className={styles.head}>
                <span className={styles.number}>
                  {mark(`Lesson ${shownLesson.number}`)} · {mark(gradeTitle(shownLesson.grade))}
                </span>
                <h3 className={styles.title}>{mark(shownLesson.lesson.title)}</h3>
              </header>
              <section className={styles.part}>
                <h4 className={styles.partName}>What it covers</h4>
                <p className={styles.lead}>{mark(lessonCovers(shownLesson.lesson))}</p>
              </section>
              <section className={styles.part} data-shot="sheet-lesson-skill">
                <h4 className={styles.partName}>Its skill</h4>
                <p className={styles.skillName}>
                  <span aria-hidden="true">{shownLesson.bucket.icon}</span> {mark(shownLesson.bucket.name)}
                </p>
                <p className={styles.desc}>{mark(shownLesson.bucket.description)}</p>
                <ProgressBar
                  done={shownLesson.bucket.lessons.filter(({ lesson }) => progress.completedLessons.includes(lesson.id)).length}
                  total={shownLesson.bucket.lessons.length}
                  className={styles.bar}
                />
              </section>
            </>
          )}
        </article>
      </div>
    </Modal>
  );
};
