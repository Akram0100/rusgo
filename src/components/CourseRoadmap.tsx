import React from 'react';
import { ArrowLeft, CheckCircle2, Lock, Map as MapIcon, Play, Sparkles } from 'lucide-react';
import { LessonPackage } from '../types/lesson';
import { A1_UNITS } from '../data/lessons';
import { getUnitNextLessonId, groupA1LessonsByUnit, isLessonUnlocked } from '../utils/units';

interface CourseRoadmapProps {
  lessons: LessonPackage[];
  activeLessonId: string;
  currentLevel: 'A1' | 'A2' | 'B1';
  unlockedLessons: string[];
  completedLessons: string[];
  onSelectLevel: (level: 'A1' | 'A2' | 'B1') => void;
  onSelectLesson: (lessonId: string) => void;
  onBackToLesson: () => void;
  onOpenAiModal: () => void;
  onOpenAlphabet?: () => void;
}

export const CourseRoadmap: React.FC<CourseRoadmapProps> = ({
  lessons,
  activeLessonId,
  currentLevel,
  unlockedLessons,
  completedLessons,
  onSelectLevel,
  onSelectLesson,
  onBackToLesson,
  onOpenAiModal,
  onOpenAlphabet,
}) => {
  const filteredLessons = lessons.filter(
    (l) => (l.level || 'A1').toUpperCase() === currentLevel.toUpperCase(),
  );
  const doneInLevel = filteredLessons.filter((l) => completedLessons.includes(l.lesson_id)).length;
  const globalIndexById = new Map(filteredLessons.map((lesson, idx) => [lesson.lesson_id, idx + 1]));

  const { units, extraLessons } = groupA1LessonsByUnit(filteredLessons);
  const priorityUnits = A1_UNITS.filter((unit) => unit.priority);

  const renderLessonCard = (lesson: LessonPackage, displayNumber: number) => {
    const isSelected = lesson.lesson_id === activeLessonId;
    const isUnlocked = isLessonUnlocked(lesson.lesson_id, unlockedLessons);
    const isDone = completedLessons.includes(lesson.lesson_id);
    const vocabCount = lesson.vocabulary?.length || 0;
    const exerciseCount = lesson.exercises?.length || 10;

    return (
      <button
        key={lesson.lesson_id}
        disabled={!isUnlocked}
        onClick={() => {
          if (isUnlocked) onSelectLesson(lesson.lesson_id);
        }}
        className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left border transition-all ${
          !isUnlocked
            ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed'
            : isSelected
            ? 'bg-emerald-50/90 border-emerald-500 ring-2 ring-emerald-200/70 shadow-xs cursor-pointer'
            : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-emerald-300 cursor-pointer'
        }`}
        title={!isUnlocked ? 'Oldingi darsni yakunlang!' : lesson.topic}
      >
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
            !isUnlocked
              ? 'bg-slate-200 text-slate-500'
              : isDone
              ? 'bg-emerald-500 text-white'
              : isSelected
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          {!isUnlocked ? (
            <Lock className="w-4 h-4" />
          ) : isDone ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            displayNumber
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4
              className={`text-sm font-bold truncate ${
                !isUnlocked ? 'text-slate-400' : isSelected ? 'text-emerald-950 font-black' : 'text-slate-800'
              }`}
            >
              {lesson.topic}
            </h4>
            {isDone ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase shrink-0">
                ✓ Tayyor
              </span>
            ) : isSelected ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase shrink-0">
                Hozirgi
              </span>
            ) : isUnlocked ? (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase shrink-0">
                Ochiq
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400 font-medium">
            <span>{exerciseCount} ta mashq</span>
            {vocabCount > 0 && (
              <>
                <span>•</span>
                <span>{vocabCount} ta soʻz</span>
              </>
            )}
            {!isUnlocked && (
              <>
                <span>•</span>
                <span className="text-amber-600 font-semibold">Qulflangan</span>
              </>
            )}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Header bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <MapIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900">Kurs xaritasi</h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {currentLevel} darajasi: {doneInLevel} / {filteredLessons.length} dars bajarildi
              </p>
            </div>
          </div>

          <button
            onClick={onBackToLesson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Darsga qaytish</span>
          </button>
        </div>

        {/* CEFR Level Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl">
          {(['A1', 'A2', 'B1'] as const).map((lvl) => {
            const isActive = currentLevel === lvl;
            return (
              <button
                key={lvl}
                onClick={() => onSelectLevel(lvl)}
                className={`py-2 px-3 rounded-xl font-black text-xs sm:text-sm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <span>{lvl}</span>
                <span className="ml-1.5 text-[11px] font-medium opacity-85 hidden sm:inline">
                  {lvl === 'A1' ? '• Boshlangʻich' : lvl === 'A2' ? '• Davomiy' : '• Mustaqil'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* A1 Priority Quick-Jump Strip + 8 Units */}
      {currentLevel === 'A1' ? (
        <>
          {onOpenAlphabet && (
            <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-900 rounded-3xl p-4 sm:p-5 text-white shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center font-black text-lg shrink-0">
                  Аа
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase">
                      0-dars
                    </span>
                    <span className="text-xs text-emerald-200 font-bold">
                      Yangi boshlovchilar uchun
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-base font-black text-white mt-0.5">
                    Kirill alifbosi va oʻqish qoidalari
                  </h2>
                  <p className="text-xs text-slate-300">
                    33 ta rus harfi, chalgʻituvchi harflar (В, Н, Р, С, У, Х) va 12 savollik mashq
                  </p>
                </div>
              </div>

              <button
                onClick={onOpenAlphabet}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
              >
                Ochish
              </button>
            </section>
          )}

          <section className="bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white rounded-3xl border border-emerald-200 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-emerald-950">
                  Tezkor zarur boʻlimlar
                </h2>
                <p className="text-xs text-emerald-800/80">
                  Ish, hujjatlar va sogʻliq mavzularining 1-darsi darhol ochiq — kutmasingizdan boshlang
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold">
                Darhol ochiq
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {priorityUnits.map((unit) => {
                const doneCount = unit.lessons.filter((l) => completedLessons.includes(l.lesson_id)).length;
                const nextLessonId = getUnitNextLessonId(unit, unlockedLessons, completedLessons);
                return (
                  <button
                    key={unit.id}
                    onClick={() => onSelectLesson(nextLessonId)}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 hover:shadow-sm transition-all text-left cursor-pointer group"
                  >
                    <span className="text-2xl shrink-0 leading-none mt-0.5">{unit.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-extrabold uppercase text-emerald-700">
                          {unit.number}-boʻlim
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">
                          {doneCount}/{unit.lessons.length}
                        </span>
                      </div>
                      <div className="text-sm font-black text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                        {unit.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-semibold">
                        <Play className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                        <span>{doneCount > 0 ? 'Davom ettirish' : 'Boshlash'}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="space-y-4">
            {units.map((unit) => {
              const unitDone = unit.lessons.filter((l) => completedLessons.includes(l.lesson_id)).length;
              const progressPct = Math.round((unitDone / unit.lessons.length) * 100);

              return (
                <section
                  key={unit.id}
                  className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shrink-0">
                        {unit.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                            {unit.number}-boʻlim
                          </span>
                          {unit.priority && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase">
                              Zarur
                            </span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-slate-900 truncate">
                          {unit.title}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">{unit.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-extrabold text-slate-600 tabular-nums">
                        {unitDone}/{unit.lessons.length}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {unit.lessons.map((lesson) =>
                      renderLessonCard(lesson, globalIndexById.get(lesson.lesson_id) ?? 1),
                    )}
                  </div>
                </section>
              );
            })}

            {extraLessons.length > 0 && (
              <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <span>✨ AI yaratgan darslar</span>
                  <span className="text-xs font-bold text-slate-400">({extraLessons.length} ta)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {extraLessons.map((lesson) =>
                    renderLessonCard(lesson, globalIndexById.get(lesson.lesson_id) ?? 1),
                  )}
                </div>
              </section>
            )}
          </div>
        </>
      ) : (
        <section className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
          <h2 className="text-base font-black text-slate-900">
            {currentLevel} Darslari ({filteredLessons.length} ta)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredLessons.map((lesson, idx) => renderLessonCard(lesson, idx + 1))}
          </div>
        </section>
      )}

      {/* AI Lesson Generator CTA */}
      <button
        onClick={onOpenAiModal}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-amber-300" />
        <span>+ Yangi dars yaratish (Gemini AI)</span>
      </button>
    </div>
  );
};
