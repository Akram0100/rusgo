import { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { LESSON_1_DATA } from './data/lesson1';
import { Exercise, LessonPackage } from './types/lesson';
import { addRetry, buildDuolingoProgression, lessonStepsDone } from './utils/duolingoFlow';
import { LessonHeader } from './components/LessonHeader';
import { ExerciseRenderer } from './components/ExerciseRenderer';
import { FeedbackBanner } from './components/FeedbackBanner';
import { DailyGoalToast } from './components/DailyGoalToast';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OutOfHearts } from './components/OutOfHearts';
import { AchievementToast } from './components/AchievementToast';
import { ReviewReminder } from './components/ReviewReminder';

const LessonDrawer = lazy(() => import('./components/LessonDrawer').then((m) => ({ default: m.LessonDrawer })));
const CourseRoadmap = lazy(() => import('./components/CourseRoadmap').then((m) => ({ default: m.CourseRoadmap })));
const JsonViewer = lazy(() => import('./components/JsonViewer').then((m) => ({ default: m.JsonViewer })));
const CompletionModal = lazy(() => import('./components/CompletionModal').then((m) => ({ default: m.CompletionModal })));
const AuthModal = lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));
const VocabularyModal = lazy(() => import('./components/VocabularyModal').then((m) => ({ default: m.VocabularyModal })));
const AiLessonModal = lazy(() => import('./components/AiLessonModal').then((m) => ({ default: m.AiLessonModal })));
const SpeakingModal = lazy(() => import('./components/SpeakingModal').then((m) => ({ default: m.SpeakingModal })));
const FlashcardsModal = lazy(() => import('./components/FlashcardsModal').then((m) => ({ default: m.FlashcardsModal })));
const AchievementsModal = lazy(() => import('./components/AchievementsModal').then((m) => ({ default: m.AchievementsModal })));
const SpeedMatchModal = lazy(() => import('./components/SpeedMatchModal').then((m) => ({ default: m.SpeedMatchModal })));
const RoleplayModal = lazy(() => import('./components/RoleplayModal').then((m) => ({ default: m.RoleplayModal })));
const ReviewModal = lazy(() => import('./components/ReviewModal').then((m) => ({ default: m.ReviewModal })));
const GrammarModal = lazy(() => import('./components/GrammarModal').then((m) => ({ default: m.GrammarModal })));
const AlphabetModal = lazy(() => import('./components/AlphabetModal').then((m) => ({ default: m.AlphabetModal })));
const LeaderboardModal = lazy(() => import('./components/LeaderboardModal').then((m) => ({ default: m.LeaderboardModal })));
import {
  ReviewDeck,
  ReviewQuestion,
  addDays,
  addWords,
  buildReviewSession,
  dueCards,
  gradeCard,
  lessonWords,
  loadReviewDeck,
  mergeReviewDecks,
  parseReviewDeck,
  saveReviewDeck,
  serializeReviewDeck,
} from './utils/review';
import {
  daysBetween,
  findNewAchievements,
  getLocalDateString,
  loadUserStats,
  mergeCloudStats,
  registerLessonDay,
  saveUserStats,
} from './utils/gamification';
import {
  MAX_HEARTS,
  LESSON_FIRST_XP,
  getLessonXp,
  ROLEPLAY_FIRST_XP,
  ROLEPLAY_REPEAT_XP,
} from './utils/xp';
import { Achievement, UserStats } from './types/gamification';
import { watchAuthState, loadUserProfile, syncUserProfile, signOutUser } from './utils/cloud';
import {
  playSuccessChime,
  playErrorTone,
  playLessonComplete,
  speakRussian,
  preloadAudioRecordings,
} from './utils/audio';
import { withShuffledChoices } from './utils/shuffle';
import { checkTypedAgainst, isRightOrder } from './utils/typing';

// Lesson levels are free-form strings (AI lessons too); map them onto the three known levels.
const toLevel = (value?: string): 'A1' | 'A2' | 'B1' | null => {
  const level = (value || 'A1').toUpperCase();
  return level === 'A1' || level === 'A2' || level === 'B1' ? level : null;
};

export default function App() {
  const [lessons, setLessons] = useState<LessonPackage[]>([LESSON_1_DATA]);
  const [activeLessonId, setActiveLessonId] = useState<string>(LESSON_1_DATA.lesson_id);
  const [activeTab, setActiveTab] = useState<'trainer' | 'path' | 'json'>('trainer');

  // Load the remaining 52 built-in lessons in a separate chunk right after the first render
  useEffect(() => {
    let cancelled = false;
    import('./data/lessons')
      .then(({ INITIAL_LESSONS }) => {
        if (cancelled) return;
        setLessons((prev) => {
          const builtInIds = new Set(INITIAL_LESSONS.map((l) => l.lesson_id));
          const extra = prev.filter((l) => !builtInIds.has(l.lesson_id));
          return [...INITIAL_LESSONS, ...extra];
        });
      })
      .catch((error) => console.error('Could not load lesson catalog:', error));
    return () => {
      cancelled = true;
    };
  }, []);

  // CEFR Level State (A1 / A2 / B1)
  const [currentLevel, setCurrentLevel] = useState<'A1' | 'A2' | 'B1'>('A1');

  // Progressive Unlock State (Duolingo style)
  const [unlockedLessons, setUnlockedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('rusgo_unlocked_lessons');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['a1_lesson_01'];
  });

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('rusgo_completed_lessons');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // User Authentication & Cloud Sync
  const [user, setUser] = useState<any | null>(null);
  // Only push changes back to Firestore after the user's cloud profile has been loaded and merged
  const [syncedUid, setSyncedUid] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Gamburger darslar menyusi holati
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Gamification state
  const [stats, setStats] = useState<UserStats>(loadUserStats);
  // Achievements unlocked a moment ago, shown in the toast until it closes
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);

  // Modals
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [isVocabularyOpen, setIsVocabularyOpen] = useState<boolean>(false);
  const [isSpeakingModalOpen, setIsSpeakingModalOpen] = useState<boolean>(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState<boolean>(false);
  const [isSpeedMatchOpen, setIsSpeedMatchOpen] = useState<boolean>(false);
  const [isRoleplayOpen, setIsRoleplayOpen] = useState<boolean>(false);
  const [isGrammarOpen, setIsGrammarOpen] = useState<boolean>(false);
  const [isAlphabetOpen, setIsAlphabetOpen] = useState<boolean>(false);
  const [speakingTargetText, setSpeakingTargetText] = useState<string>('');

  // Spaced repetition: the words of finished lessons, each due again on its own day
  const [reviewDeck, setReviewDeck] = useState<ReviewDeck>(loadReviewDeck);
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const [reviewQuestions, setReviewQuestions] = useState<ReviewQuestion[]>([]);
  // A new number for every session, so the review screen starts afresh
  const [reviewSessionId, setReviewSessionId] = useState<number>(0);

  useEffect(() => saveReviewDeck(reviewDeck), [reviewDeck]);

  // Lessons finished before the review existed (or on another device) put their words in it, due today
  useEffect(() => {
    const today = getLocalDateString();
    setReviewDeck((deck) =>
      lessons
        .filter((lesson) => completedLessons.includes(lesson.lesson_id))
        .reduce((next, lesson) => addWords(next, lessonWords(lesson), today), deck)
    );
  }, [lessons, completedLessons]);

  // Listen to Firebase Auth state
  useEffect(() => {
    let cancelled = false;
    let authAttempt = 0;
    let unsubscribe: (() => void) | undefined;

    // Firebase is a separate chunk: it starts loading right after the first render
    watchAuthState(async (currentUser) => {
      const attempt = ++authAttempt;
      setUser(currentUser);
      if (!currentUser) {
        setSyncedUid(null);
        return;
      }

      // Load and merge cloud profile before allowing writes back to Firestore
      const profile = await loadUserProfile(currentUser.uid);
      if (cancelled || attempt !== authAttempt) return;

      if (profile) {
        if (profile.unlockedLessons?.length) {
          setUnlockedLessons((prev) => {
            const combined = Array.from(new Set([...prev, ...profile.unlockedLessons]));
            localStorage.setItem('rusgo_unlocked_lessons', JSON.stringify(combined));
            return combined;
          });
        }
        if (profile.completedLessons?.length) {
          setCompletedLessons((prev) => {
            const combined = Array.from(new Set([...prev, ...profile.completedLessons]));
            localStorage.setItem('rusgo_completed_lessons', JSON.stringify(combined));
            return combined;
          });
        }
        if (profile.currentLevel) {
          setCurrentLevel(profile.currentLevel);
        }
        setStats((prev) => {
          const next = mergeCloudStats(prev, profile, getLocalDateString());
          saveUserStats(next);
          return next;
        });
        if (profile.reviewCards) {
          const cloudDeck = parseReviewDeck(profile.reviewCards);
          setReviewDeck((prev) => mergeReviewDecks(prev, cloudDeck));
        }
      }

      setSyncedUid(currentUser.uid);
    })
      .then((stop) => {
        if (cancelled) stop();
        else unsubscribe = stop;
      })
      .catch((error) => console.error('Could not start Firebase auth:', error));

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  // Debounced full sync to Firestore (progress, streak, achievements, roleplays, and Leitner review deck)
  useEffect(() => {
    if (!user || syncedUid !== user.uid) return;
    const timer = window.setTimeout(() => {
      syncUserProfile({
        uid: user.uid,
        displayName: user.displayName || 'Oʻquvchi',
        photoURL: user.photoURL || null,
        email: user.email || null,
        currentLevel,
        unlockedLessons,
        completedLessons,
        xp: stats.xp,
        streakDays: stats.streakDays,
        lastActiveDate: stats.lastActiveDate,
        hearts: MAX_HEARTS,
        unlockedAchievements: stats.unlockedAchievements,
        completedRoleplays: stats.completedRoleplays,
        reviewCards: serializeReviewDeck(reviewDeck),
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [
    user,
    syncedUid,
    currentLevel,
    unlockedLessons,
    completedLessons,
    stats.xp,
    stats.streakDays,
    stats.lastActiveDate,
    stats.unlockedAchievements,
    stats.completedRoleplays,
    reviewDeck,
  ]);

  const handleOpenSpeaking = (text: string) => {
    setSpeakingTargetText(text);
    setIsSpeakingModalOpen(true);
  };

  const handleAddXp = (amount: number) => {
    setStats((prev) => {
      const next = { ...prev, xp: prev.xp + amount };
      saveUserStats(next);
      return next;
    });
  };

  // Lesson progression state
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  // The attempt ended because the last heart was spent; the lesson has to be started again
  const [isOutOfHearts, setIsOutOfHearts] = useState<boolean>(false);
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  // Exercises answered wrongly: they come back at the end of the lesson until they are answered right
  const [retrySteps, setRetrySteps] = useState<Exercise[]>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  // XP the last completed lesson paid (first completion vs. repeat), for the completion screen
  const [lessonXpEarned, setLessonXpEarned] = useState<number>(LESSON_FIRST_XP);
  // Bumped whenever a lesson is (re)started so its answer choices get reshuffled
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);

  // Exercise interaction state (a typing step keeps the typed text in selectedOption)
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  // A typed answer accepted with one wrong letter: the spelling to show
  const [typoNote, setTypoNote] = useState<string | null>(null);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [usedWordIndices, setUsedWordIndices] = useState<number[]>([]);
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  const activeLesson = lessons.find((l) => l.lesson_id === activeLessonId) || lessons[0];
  const activeLessonIndex = lessons.findIndex((l) => l.lesson_id === activeLessonId);
  const activeLessonLevel = toLevel(activeLesson.level) ?? currentLevel;
  // Number shown to the learner: position inside the lesson's own level, as in the lessons menu
  const activeLessonNumber =
    lessons
      .filter((l) => (l.level || 'A1').toUpperCase() === (activeLesson.level || 'A1').toUpperCase())
      .findIndex((l) => l.lesson_id === activeLesson.lesson_id) + 1;

  // Duolingo step-by-step progression: teach 1 word first, then test it right away!
  const lessonSteps = useMemo(() => {
    return buildDuolingoProgression(activeLesson);
  }, [activeLesson]);
  // ...then the exercises that were answered wrongly, asked again
  const activeSteps = useMemo(() => [...lessonSteps, ...retrySteps], [lessonSteps, retrySteps]);
  const isRetryStep = currentIndex >= lessonSteps.length;

  const rawExercise = activeSteps[currentIndex] || activeSteps[0];
  // Choices are shuffled for display only; answers are graded by value, so grading is unaffected.
  // shuffleSeed forces a fresh shuffle when the lesson is restarted.
  const currentExercise = useMemo(
    () => (rawExercise && rawExercise.type !== 'learn_word' ? withShuffledChoices(rawExercise) : rawExercise),
    [rawExercise, shuffleSeed]
  );
  // Progress counts the lesson's own steps: a wrong answer does not move it, its retry does once it is right
  const stepsDone = isCompleted
    ? lessonSteps.length
    : lessonStepsDone(lessonSteps.length, currentIndex, isChecked, retrySteps.length);

  // Warm pre-generated MP3s and locally saved recordings for this lesson (never calls /api/tts)
  useEffect(() => {
    if (activeLesson) {
      const textsToPreload = [
        ...activeLesson.exercises.map((e) => e.target_audio_text),
        ...(activeLesson.vocabulary || []).map((v) => v.audio_text || v.term),
      ];
      preloadAudioRecordings(textsToPreload);
    }
  }, [activeLesson]);

  // Reset exercise-specific interaction state
  const resetExerciseState = useCallback(() => {
    setSelectedOption(null);
    setSelectedWords([]);
    setUsedWordIndices([]);
    setIsChecked(false);
    setIsCorrect(false);
    setTypoNote(null);
  }, []);

  // Full reset for restarting current lesson
  const handleResetLesson = () => {
    setCurrentIndex(0);
    setHearts(MAX_HEARTS);
    setIsOutOfHearts(false);
    setMistakesCount(0);
    setRetrySteps([]);
    setIsCompleted(false);
    setShuffleSeed((seed) => seed + 1);
    resetExerciseState();
    // Start from the top, not where the long completion screen was scrolled to
    window.scrollTo({ top: 0 });
  };

  // Switch to another lesson
  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveTab('trainer');
    // Keep the level tab in sync with the opened lesson (e.g. "next lesson" crossing from A1 to A2)
    const target = lessons.find((l) => l.lesson_id === lessonId);
    const targetLevel = target && toLevel(target.level);
    if (targetLevel) setCurrentLevel(targetLevel);
    setCurrentIndex(0);
    setHearts(MAX_HEARTS);
    setIsOutOfHearts(false);
    setMistakesCount(0);
    setRetrySteps([]);
    setIsCompleted(false);
    setShuffleSeed((seed) => seed + 1);
    resetExerciseState();
    // The new lesson starts at its top, with its title, progress and hearts in view
    window.scrollTo({ top: 0 });
  };

  // Switch level (A1 / A2 / B1)
  const handleSelectLevel = (level: 'A1' | 'A2' | 'B1') => {
    setCurrentLevel(level);
    const levelLessons = lessons.filter(
      (l) => (l.level || 'A1').toUpperCase() === level.toUpperCase()
    );
    if (levelLessons.length > 0) {
      // Find first unlocked or default to first
      const target =
        levelLessons.find((l) => unlockedLessons.includes(l.lesson_id)) || levelLessons[0];

      // Auto-unlock first lesson of that level if reached
      if (!unlockedLessons.includes(levelLessons[0].lesson_id)) {
        setUnlockedLessons((prev) => {
          const next = [...prev, levelLessons[0].lesson_id];
          localStorage.setItem('rusgo_unlocked_lessons', JSON.stringify(next));
          return next;
        });
      }
      if (activeTab !== 'path') {
        handleSelectLesson(target.lesson_id);
      }
    }
  };

  // Next lesson transition with unlock
  const handleNextLesson = () => {
    const nextIdx = activeLessonIndex + 1;
    if (nextIdx < lessons.length) {
      const nextLessonId = lessons[nextIdx].lesson_id;
      if (!unlockedLessons.includes(nextLessonId)) {
        setUnlockedLessons((prev) => {
          const next = [...prev, nextLessonId];
          localStorage.setItem('rusgo_unlocked_lessons', JSON.stringify(next));
          return next;
        });
      }
      handleSelectLesson(nextLessonId);
    }
  };

  // Progress counters behind the achievements that have no other trigger (see getAchievementsWithProgress)
  const bumpCounter = (key: 'speakingAttemptsCount' | 'flashcardsMasteredCount' | 'aiLessonsCreatedCount') => {
    setStats((prev) => {
      const next = { ...prev, [key]: prev[key] + 1 };
      saveUserStats(next);
      return next;
    });
  };

  // Speaking success handler
  const handleSpeakingSuccess = () => {
    setStats((prev) => {
      const next = { ...prev, xp: prev.xp + 10 };
      saveUserStats(next);
      return next;
    });
  };

  // Review: what is due today and tomorrow, and the words the wrong choices are taken from
  const today = getLocalDateString();
  const dueReview = useMemo(() => dueCards(reviewDeck, today), [reviewDeck, today]);
  const dueTomorrowCount = useMemo(() => dueCards(reviewDeck, addDays(today, 1)).length, [reviewDeck, today]);
  const deckCards = Object.values(reviewDeck);
  const nextDueInDays = deckCards.length > 0
    ? Math.max(0, Math.min(...deckCards.map((card) => daysBetween(today, card.due))))
    : null;

  const handleOpenReview = () => {
    // Wrong choices come from the learner's own words once there are enough of them, else from every lesson
    const pool = deckCards.length >= 4 ? deckCards : lessons.flatMap(lessonWords);
    setReviewQuestions(buildReviewSession(dueReview, pool));
    setReviewSessionId((id) => id + 1);
    setIsReviewOpen(true);
  };

  // The first answer to a word in a session moves it to its next review day
  const handleReviewAnswer = (term: string, right: boolean) => {
    setReviewDeck((deck) => (deck[term] ? { ...deck, [term]: gradeCard(deck[term], right, getLocalDateString()) } : deck));
  };

  // A finished review counts the day for the streak, as a finished lesson does, and pays its XP
  const handleReviewFinished = (xp: number) => {
    setStats((prev) => {
      const next = registerLessonDay(prev, getLocalDateString());
      saveUserStats(next);
      return next;
    });
    handleAddXp(xp);
  };

  // Add a newly generated AI lesson
  const handleLessonGenerated = (newLesson: LessonPackage) => {
    setLessons((prev) => [...prev, newLesson]);
    setUnlockedLessons((prev) => [...prev, newLesson.lesson_id]);
    handleSelectLesson(newLesson.lesson_id);
    // The new lesson is not in `lessons` yet, so handleSelectLesson cannot look its level up
    const newLevel = toLevel(newLesson.level);
    if (newLevel) setCurrentLevel(newLevel);
    bumpCounter('aiLessonsCreatedCount');
  };

  // Multiple choice selection
  const handleSelectOption = (option: string) => {
    if (isChecked) return;
    setSelectedOption(option);
  };

  // Sentence builder: add word from pool
  const handleAddWord = (word: string, indexInPool: number) => {
    if (isChecked) return;
    setSelectedWords((prev) => [...prev, word]);
    setUsedWordIndices((prev) => [...prev, indexInPool]);
  };

  // Sentence builder: remove word from selected list
  const handleRemoveWord = (indexInSelected: number) => {
    if (isChecked) return;
    const poolIndexToRemove = usedWordIndices[indexInSelected];
    setSelectedWords((prev) => prev.filter((_, idx) => idx !== indexInSelected));
    setUsedWordIndices((prev) => prev.filter((idx) => idx !== poolIndexToRemove));
  };

  const isLearnStep = currentExercise?.type === 'learn_word';
  const hasAnswer =
    isLearnStep ||
    (currentExercise?.type === 'multiple_choice' && selectedOption !== null) ||
    (currentExercise?.type === 'fill_blank' && selectedOption !== null) ||
    (currentExercise?.type === 'translate_order' && selectedWords.length > 0) ||
    (currentExercise?.type === 'type_word' && Boolean(selectedOption?.trim()));

  // Proceed to next exercise or complete lesson with unlock & cloud sync
  const handleContinue = useCallback(() => {
    // The answer that was just shown cost the last heart: the attempt ends here
    if (hearts === 0) {
      setIsOutOfHearts(true);
      return;
    }

    if (currentIndex + 1 < activeSteps.length) {
      setCurrentIndex((prev) => prev + 1);
      resetExerciseState();
    } else {
      // A lesson pays full XP (plus a little for each new-word card it taught) the first time and a smaller
      // amount when it is repeated. The cards pay nothing on their own: a failed or repeated attempt cannot farm them.
      const isFirstCompletion = !completedLessons.includes(activeLessonId);
      const learnCards = lessonSteps.filter((step) => step.type === 'learn_word').length;
      const lessonXp = getLessonXp(isFirstCompletion, learnCards);
      const today = getLocalDateString();

      setLessonXpEarned(lessonXp);
      setIsCompleted(true);
      playLessonComplete();

      // 1. Mark lesson as completed
      setCompletedLessons((prev) => {
        const next = Array.from(new Set([...prev, activeLessonId]));
        localStorage.setItem('rusgo_completed_lessons', JSON.stringify(next));
        return next;
      });
      // Its words join the review, first due tomorrow (words already there keep their schedule)
      setReviewDeck((deck) => addWords(deck, lessonWords(activeLesson), addDays(today, 1)));

      // 2. Unlock next lesson (Duolingo style)
      setUnlockedLessons((prev) => {
        const nextLessons = [...prev];
        const nextIdx = activeLessonIndex + 1;
        if (nextIdx < lessons.length) {
          const nextLessonId = lessons[nextIdx].lesson_id;
          if (!nextLessons.includes(nextLessonId)) {
            nextLessons.push(nextLessonId);
          }
        }
        localStorage.setItem('rusgo_unlocked_lessons', JSON.stringify(nextLessons));
        return nextLessons;
      });

      // Update XP, the streak (a completed lesson is what counts a day) & achievements
      setStats((prev) => {
        const next = {
          ...registerLessonDay(prev, today),
          xp: prev.xp + lessonXp,
          completedLessonsCount: prev.completedLessonsCount + (isFirstCompletion ? 1 : 0),
          perfectLessonsCount:
            mistakesCount === 0 ? prev.perfectLessonsCount + 1 : prev.perfectLessonsCount,
        };
        saveUserStats(next);
        return next;
      });
    }
  }, [
    currentIndex,
    activeSteps,
    lessonSteps,
    resetExerciseState,
    activeLesson,
    activeLessonId,
    activeLessonIndex,
    lessons,
    completedLessons,
    hearts,
    mistakesCount,
  ]);

  // Check user answer
  const handleCheck = useCallback(() => {
    if (!currentExercise || !hasAnswer || isChecked) return;

    if (currentExercise.type === 'learn_word') {
      handleContinue();
      return;
    }

    let correct = false;

    if (currentExercise.type === 'multiple_choice') {
      correct = selectedOption === currentExercise.correct_answer;
    } else if (currentExercise.type === 'fill_blank') {
      correct =
        selectedOption?.trim().toLowerCase() ===
        currentExercise.blank_answer.trim().toLowerCase();
    } else if (currentExercise.type === 'translate_order') {
      // The other natural word orders an exercise lists are right too
      correct = isRightOrder(selectedWords, currentExercise.correct_order, currentExercise.accepted_orders);
    } else if (currentExercise.type === 'type_word') {
      // One wrong letter in a longer word still counts, with the spelling of the form being written shown
      const result = checkTypedAgainst(selectedOption ?? '', [currentExercise.answer, ...(currentExercise.accept ?? [])]);
      correct = result.verdict !== 'wrong';
      if (result.verdict === 'typo') setTypoNote(`Imloga eʼtibor bering: ${result.answers.join(' / ')}`);
    }

    setIsCorrect(correct);
    setIsChecked(true);

    if (correct) {
      playSuccessChime();
      speakRussian(currentExercise.target_audio_text);
    } else {
      playErrorTone();
      setMistakesCount((prev) => prev + 1);
      setHearts((prev) => Math.max(0, prev - 1));
      // Asked again at the end of the lesson (as authored: its choices are shuffled afresh then)
      setRetrySteps((prev) => addRetry(prev, rawExercise));
    }
  }, [currentExercise, rawExercise, hasAnswer, isChecked, selectedOption, selectedWords, handleContinue]);

  // While any modal or the lessons menu is open, Enter belongs to it and must not reach the lesson below
  const isOverlayOpen =
    isDrawerOpen ||
    isAuthModalOpen ||
    isAiModalOpen ||
    isVocabularyOpen ||
    isSpeakingModalOpen ||
    isFlashcardsOpen ||
    isSpeedMatchOpen ||
    isRoleplayOpen ||
    isGrammarOpen ||
    isAchievementsOpen ||
    isLeaderboardOpen ||
    isReviewOpen;

  // Keyboard shortcut listener for Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'trainer' || isCompleted || isOutOfHearts || isOverlayOpen) return;

      if (e.key === 'Enter') {
        if (!isChecked && hasAnswer) {
          e.preventDefault();
          handleCheck();
        } else if (isChecked) {
          e.preventDefault();
          handleContinue();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    isCompleted,
    isOutOfHearts,
    isChecked,
    hasAnswer,
    isOverlayOpen,
    handleCheck,
    handleContinue,
  ]);

  // Pay each newly unlocked achievement's XP exactly once, and tell the learner about it
  useEffect(() => {
    const fresh = findNewAchievements(stats);
    if (fresh.length === 0) return;

    setNewAchievements((shown) => [...shown, ...fresh.filter((a) => !shown.some((s) => s.id === a.id))]);
    setStats((prev) => {
      // Re-checked against the latest stats, so running twice for the same stats cannot pay twice
      const due = findNewAchievements(prev);
      if (due.length === 0) return prev;
      const next = {
        ...prev,
        xp: prev.xp + due.reduce((sum, achievement) => sum + achievement.rewardXp, 0),
        unlockedAchievements: [...prev.unlockedAchievements, ...due.map((achievement) => achievement.id)],
      };
      saveUserStats(next);
      return next;
    });
  }, [stats]);

  // A finished role-play pays more the first time than on repeats
  const handleRoleplayComplete = (scenarioId: string) => {
    const firstTime = !stats.completedRoleplays.includes(scenarioId);
    const xp = firstTime ? ROLEPLAY_FIRST_XP : ROLEPLAY_REPEAT_XP;
    handleAddXp(xp);
    if (firstTime) {
      setStats((prev) => {
        if (prev.completedRoleplays.includes(scenarioId)) return prev;
        const next = { ...prev, completedRoleplays: [...prev.completedRoleplays, scenarioId] };
        saveUserStats(next);
        return next;
      });
    }
    return { xp, firstTime };
  };

  const handleSignOut = async () => {
    await signOutUser();
    setSyncedUid(null);
    setUser(null);
  };

  // Determine correct answer text for wrong response banner
  const getCorrectAnswerDisplay = () => {
    if (!currentExercise) return '';
    if (currentExercise.type === 'multiple_choice') return currentExercise.correct_answer;
    if (currentExercise.type === 'fill_blank') return currentExercise.blank_answer;
    if (currentExercise.type === 'translate_order') return currentExercise.correct_order.join(' ');
    if (currentExercise.type === 'type_word') return [currentExercise.answer, ...(currentExercise.accept ?? [])].join(' / ');
    return '';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden w-full max-w-full">
      {/* Top Bar Header with Hamburger (☰) Menu and User Profile */}
      <LessonHeader
        currentStep={stepsDone}
        totalSteps={lessonSteps.length}
        hearts={hearts}
        maxHearts={MAX_HEARTS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onResetLesson={handleResetLesson}
        streakDays={stats.streakDays}
        xp={stats.xp}
        currentLevel={activeLessonLevel}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenAchievements={() => setIsAchievementsOpen(true)}
        onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        activeLessonNumber={activeLessonNumber}
        activeLessonTopic={activeLesson.topic}
        onToggleIntro={() => setIsVocabularyOpen(true)}
      />

      {/* Gamburger Darslar Menyusi (Side Drawer with Level Switcher & Progressive Lock) */}
      {isDrawerOpen && (
        <Suspense fallback={null}>
          <LessonDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            lessons={lessons}
            activeLessonId={activeLessonId}
            onSelectLesson={handleSelectLesson}
            streakDays={stats.streakDays}
            xp={stats.xp}
            currentLevel={currentLevel}
            onSelectLevel={handleSelectLevel}
            unlockedLessons={unlockedLessons}
            completedLessons={completedLessons}
            user={user}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onSignOut={handleSignOut}
            onOpenAiModal={() => setIsAiModalOpen(true)}
            onOpenVocabulary={() => setIsVocabularyOpen(true)}
            onOpenFlashcards={() => setIsFlashcardsOpen(true)}
            onOpenSpeedMatch={() => setIsSpeedMatchOpen(true)}
            onOpenRoleplay={() => setIsRoleplayOpen(true)}
            onOpenGrammar={() => setIsGrammarOpen(true)}
            onOpenAlphabet={() => setIsAlphabetOpen(true)}
            onOpenReview={handleOpenReview}
            reviewDueCount={dueReview.length}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            onResetLesson={handleResetLesson}
            onToggleJson={() => setActiveTab(activeTab === 'json' ? 'trainer' : 'json')}
            onOpenRoadmap={() => {
              setActiveTab('path');
              window.scrollTo({ top: 0 });
            }}
            activeTab={activeTab}
          />
        </Suspense>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-8 pb-32">
        {/* Words due for review: offered at the start of a lesson and once it is finished */}
        {activeTab === 'trainer' && dueReview.length > 0 && !isOutOfHearts && (isCompleted || (currentIndex === 0 && !isChecked)) && (
          <ReviewReminder count={dueReview.length} onStart={handleOpenReview} />
        )}
        {activeTab === 'trainer' && !isCompleted && !isOutOfHearts && currentIndex === 0 && !isChecked && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-xs">
            <span className="text-emerald-950 font-semibold">
              11 ta A1 boʻlimi — <span className="font-extrabold">Ish</span>, <span className="font-extrabold">Hujjatlar</span> va <span className="font-extrabold">Sogʻliq</span> darhol ochiq
            </span>
            <button
              onClick={() => {
                setActiveTab('path');
                window.scrollTo({ top: 0 });
              }}
              className="font-black text-emerald-700 hover:text-emerald-900 underline-offset-2 hover:underline cursor-pointer shrink-0"
            >
              Xaritani ochish →
            </button>
          </div>
        )}
        {activeTab === 'trainer' ? (
          isCompleted ? (
            <Suspense fallback={<div className="py-12 text-center text-sm font-semibold text-slate-400">Yuklanmoqda...</div>}>
              <CompletionModal
                lessonData={activeLesson}
                lessonNumber={activeLessonNumber}
                xpEarned={lessonXpEarned}
                mistakesCount={mistakesCount}
                answeredSteps={lessonSteps.filter((step) => step.type !== 'learn_word').length}
                onRestart={handleResetLesson}
                onNextLesson={handleNextLesson}
                hasNextLesson={activeLessonIndex + 1 < lessons.length}
              />
            </Suspense>
          ) : isOutOfHearts ? (
            <OutOfHearts
              answered={stepsDone}
              total={lessonSteps.length}
              maxHearts={MAX_HEARTS}
              onRestart={handleResetLesson}
              onOpenLessons={() => setIsDrawerOpen(true)}
            />
          ) : (
            currentExercise && (
              <ExerciseRenderer
                exercise={currentExercise}
                isRetry={isRetryStep}
                selectedAnswer={selectedOption}
                selectedWords={selectedWords}
                usedWordIndices={usedWordIndices}
                isChecked={isChecked}
                isCorrect={isCorrect}
                onSelectOption={handleSelectOption}
                onAddWord={handleAddWord}
                onRemoveWord={handleRemoveWord}
                onOpenSpeaking={handleOpenSpeaking}
                vocabulary={activeLesson.vocabulary}
                onOpenVocabulary={() => setIsVocabularyOpen(true)}
              />
            )
          )
        ) : activeTab === 'path' ? (
          <Suspense fallback={<div className="py-12 text-center text-sm font-semibold text-slate-400">Yuklanmoqda...</div>}>
            <CourseRoadmap
              lessons={lessons}
              activeLessonId={activeLessonId}
              currentLevel={currentLevel}
              unlockedLessons={unlockedLessons}
              completedLessons={completedLessons}
              onSelectLevel={handleSelectLevel}
              onSelectLesson={handleSelectLesson}
              onBackToLesson={() => {
                setActiveTab('trainer');
                window.scrollTo({ top: 0 });
              }}
              onOpenAiModal={() => setIsAiModalOpen(true)}
              onOpenAlphabet={() => setIsAlphabetOpen(true)}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<div className="py-12 text-center text-sm font-semibold text-slate-400">Yuklanmoqda...</div>}>
            <JsonViewer lessonData={activeLesson} />
          </Suspense>
        )}
      </main>

      {/* Bottom Sticky Action / Feedback Footer */}
      {activeTab === 'trainer' && !isCompleted && !isOutOfHearts && currentExercise && (
        <FeedbackBanner
          isChecked={isChecked}
          isCorrect={isCorrect}
          hasAnswer={hasAnswer}
          explanation={currentExercise.explanation}
          note={typoNote ?? undefined}
          correctAnswerText={getCorrectAnswerDisplay()}
          onCheck={handleCheck}
          onContinue={handleContinue}
          targetAudioText={currentExercise.target_audio_text}
          onOpenSpeaking={handleOpenSpeaking}
          isLearnWord={currentExercise.type === 'learn_word'}
        />
      )}

      {/* User Auth Modal (Google / guest) */}
      {isAuthModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onLoginSuccess={(signedUser) => {
              setUser(signedUser);
            }}
          />
        </Suspense>
      )}

      {/* Vocabulary Modal */}
      {isVocabularyOpen && (
        <Suspense fallback={null}>
          <VocabularyModal
            isOpen={isVocabularyOpen}
            onClose={() => setIsVocabularyOpen(false)}
            topic={activeLesson.topic}
            vocabulary={activeLesson.vocabulary}
            onOpenSpeaking={handleOpenSpeaking}
          />
        </Suspense>
      )}

      {/* AI Lesson Generator Modal */}
      {isAiModalOpen && (
        <Suspense fallback={null}>
          <AiLessonModal
            isOpen={isAiModalOpen}
            onClose={() => setIsAiModalOpen(false)}
            onLessonGenerated={handleLessonGenerated}
          />
        </Suspense>
      )}

      {/* Real-time Russian Speaking / Pronunciation Modal */}
      {isSpeakingModalOpen && (
        <Suspense fallback={null}>
          <SpeakingModal
            isOpen={isSpeakingModalOpen}
            onClose={() => setIsSpeakingModalOpen(false)}
            targetText={speakingTargetText}
            onSuccess={handleSpeakingSuccess}
            onAttempt={() => bumpCounter('speakingAttemptsCount')}
          />
        </Suspense>
      )}

      {/* 3D Flip Flashcards Modal for Vocabulary Practice */}
      {isFlashcardsOpen && (
        <Suspense fallback={null}>
          <FlashcardsModal
            isOpen={isFlashcardsOpen}
            onClose={() => setIsFlashcardsOpen(false)}
            onMastered={() => bumpCounter('flashcardsMasteredCount')}
            topic={activeLesson.topic}
            vocabulary={activeLesson.vocabulary || []}
            onOpenSpeaking={handleOpenSpeaking}
          />
        </Suspense>
      )}

      {/* Gamification Achievements and Stats Modal */}
      {isAchievementsOpen && (
        <Suspense fallback={null}>
          <AchievementsModal
            isOpen={isAchievementsOpen}
            onClose={() => setIsAchievementsOpen(false)}
            stats={stats}
          />
        </Suspense>
      )}

      {/* Speed Match Mini-Game Modal */}
      {isSpeedMatchOpen && (
        <Suspense fallback={null}>
          <SpeedMatchModal
            isOpen={isSpeedMatchOpen}
            onClose={() => setIsSpeedMatchOpen(false)}
            topic={activeLesson.topic}
            vocabulary={activeLesson.vocabulary || []}
            allVocabulary={lessons.flatMap((l) => l.vocabulary || [])}
            onAddXp={handleAddXp}
          />
        </Suspense>
      )}

      {/* Real-life Roleplay Dialogue Simulator Modal */}
      {isRoleplayOpen && (
        <Suspense fallback={null}>
          <RoleplayModal
            isOpen={isRoleplayOpen}
            onClose={() => setIsRoleplayOpen(false)}
            onComplete={handleRoleplayComplete}
            onOpenSpeaking={handleOpenSpeaking}
          />
        </Suspense>
      )}

      {/* Spaced repetition: the review of learned words */}
      {isReviewOpen && (
        <Suspense fallback={null}>
          <ReviewModal
            key={reviewSessionId}
            onClose={() => setIsReviewOpen(false)}
            questions={reviewQuestions}
            deckSize={deckCards.length}
            nextDueInDays={nextDueInDays}
            remainingToday={dueReview.length}
            dueTomorrow={dueTomorrowCount}
            onAnswer={handleReviewAnswer}
            onFinish={handleReviewFinished}
            onMore={handleOpenReview}
          />
        </Suspense>
      )}

      {/* Grammar Tips and Rules Modal */}
      {isGrammarOpen && (
        <Suspense fallback={null}>
          <GrammarModal
            isOpen={isGrammarOpen}
            onClose={() => setIsGrammarOpen(false)}
          />
        </Suspense>
      )}

      {/* Cyrillic Alphabet & Reading Rules (0-dars) Modal */}
      {isAlphabetOpen && (
        <Suspense fallback={null}>
          <AlphabetModal
            isOpen={isAlphabetOpen}
            onClose={() => setIsAlphabetOpen(false)}
          />
        </Suspense>
      )}

      {/* Duolingo Weekly League Leaderboard Modal */}
      {isLeaderboardOpen && (
        <Suspense fallback={null}>
          <LeaderboardModal
            isOpen={isLeaderboardOpen}
            onClose={() => setIsLeaderboardOpen(false)}
            userXp={stats.xp}
            userStreak={stats.streakDays}
            userName={user?.displayName || 'Siz (Oʻquvchi)'}
            onStartLesson={() => {
              setActiveTab('trainer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </Suspense>
      )}

      {/* Daily Goal Encouragement Toast Notification */}
      <DailyGoalToast
        streakDays={stats.streakDays}
        goalDone={stats.lastActiveDate === getLocalDateString()}
        onStartClick={() => {
          setActiveTab('trainer');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Achievement unlocked notification (the XP is already paid when this shows) */}
      <AchievementToast unlocked={newAchievements} onClose={() => setNewAchievements([])} />

      {/* PWA Offline Network Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
}
