import { A1_UNITS, type A1Unit } from '../data/lessons';
import type { LessonPackage } from '../types/lesson';

/**
 * First lesson ID of every A1 unit. These are always open so learners (especially migrants who need Ish,
 * Hujjatlar, or Sogʻliq on day one) can jump straight into any unit without finishing all earlier lessons first.
 */
export const A1_UNIT_START_IDS: ReadonlySet<string> = new Set(
  A1_UNITS.map((unit) => unit.lessons[0]?.lesson_id).filter((id): id is string => Boolean(id)),
);

/** Whether a lesson can be opened: explicitly unlocked or the starting lesson of an A1 unit. */
export const isLessonUnlocked = (lessonId: string, unlockedLessons: string[]): boolean =>
  unlockedLessons.includes(lessonId) || A1_UNIT_START_IDS.has(lessonId);

/** Returns the A1 unit that contains `lessonId`, or undefined for non-built-in / A2 / B1 lessons. */
export const findUnitForLesson = (lessonId: string): A1Unit | undefined =>
  A1_UNITS.find((unit) => unit.lessons.some((lesson) => lesson.lesson_id === lessonId));

/**
 * Returns the next lesson to continue inside `unit`: the first unlocked lesson that is not completed yet,
 * falling back to the unit's first lesson when every lesson is finished.
 */
export const getUnitNextLessonId = (
  unit: A1Unit,
  unlockedLessons: string[],
  completedLessons: string[],
): string => {
  const next = unit.lessons.find(
    (lesson) => isLessonUnlocked(lesson.lesson_id, unlockedLessons) && !completedLessons.includes(lesson.lesson_id),
  );
  return next?.lesson_id ?? unit.lessons[0].lesson_id;
};

/**
 * Groups A1 lessons into the 11 structured units, collecting any additional A1 lessons (e.g. AI-generated)
 * separately in `extraLessons`.
 */
export const groupA1LessonsByUnit = (
  a1Lessons: LessonPackage[],
): { units: A1Unit[]; extraLessons: LessonPackage[] } => {
  const builtInIds = new Set(A1_UNITS.flatMap((unit) => unit.lessons.map((lesson) => lesson.lesson_id)));
  const extraLessons = a1Lessons.filter((lesson) => !builtInIds.has(lesson.lesson_id));
  return { units: A1_UNITS, extraLessons };
};
