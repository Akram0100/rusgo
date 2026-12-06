import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Volume2,
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookOpenCheck,
  AlertTriangle,
  Award,
} from 'lucide-react';
import {
  ALPHABET_GROUPS,
  ALPHABET_QUIZ,
  ALL_ALPHABET_LETTERS,
  AlphabetGroup,
  AlphabetQuizQuestion,
  READING_RULES,
} from '../data/alphabet';
import { playErrorTone, playSuccessChime, speakRussian } from '../utils/audio';
import { shuffle } from '../utils/shuffle';

interface AlphabetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AlphabetTab = 'letters' | 'rules' | 'quiz';
type LetterFilter = 'all' | 'familiar' | 'false_friends' | 'new';

interface ShuffledQuizItem extends AlphabetQuizQuestion {
  shuffledOptions: string[];
}

function buildQuizRun(): ShuffledQuizItem[] {
  return ALPHABET_QUIZ.map((q) => ({
    ...q,
    shuffledOptions: shuffle(q.options),
  }));
}

const GROUP_BADGE_STYLES: Record<AlphabetGroup['tone'], string> = {
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-100 text-amber-900 border-amber-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  violet: 'bg-violet-100 text-violet-800 border-violet-200',
  indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
};

export const AlphabetModal: React.FC<AlphabetModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<AlphabetTab>('letters');
  const [letterFilter, setLetterFilter] = useState<LetterFilter>('all');

  const [quizItems, setQuizItems] = useState<ShuffledQuizItem[]>(() => buildQuizRun());
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const visibleGroups = useMemo(() => {
    if (letterFilter === 'all') return ALPHABET_GROUPS;
    if (letterFilter === 'familiar') {
      return ALPHABET_GROUPS.filter((g) => g.id === 'familiar');
    }
    if (letterFilter === 'false_friends') {
      return ALPHABET_GROUPS.filter((g) => g.id === 'false_friends');
    }
    return ALPHABET_GROUPS.filter(
      (g) => g.id === 'new_consonants' || g.id === 'special' || g.id === 'new_vowels',
    );
  }, [letterFilter]);

  if (!isOpen) return null;

  const currentQuestion = quizItems[quizIndex];
  const isAnswered = selectedOption !== null;
  const isCurrentCorrect =
    isAnswered && currentQuestion ? selectedOption === currentQuestion.correctAnswer : false;

  const handleSelectQuizOption = (option: string) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedOption(option);
    if (option === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
      playSuccessChime();
    } else {
      playErrorTone();
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 >= quizItems.length) {
      setQuizFinished(true);
      return;
    }
    setQuizIndex((prev) => prev + 1);
    setSelectedOption(null);
  };

  const handleRestartQuiz = () => {
    setQuizItems(buildQuizRun());
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 px-5 sm:px-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-teal-50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs font-black text-base shrink-0">
              Аа
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2 flex-wrap">
                <span>Kirill alifbosi va oʻqish</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  0-dars
                </span>
              </h3>
              <p className="text-xs text-slate-500 truncate">
                Lotin alifbosiga oʻrganganlar uchun 33 ta rus harfi va oʻqish qoidalari
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
            title="Yopish (Esc)"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Tabs */}
        <div className="flex items-center gap-2 p-3 px-5 sm:px-6 bg-slate-50 border-b border-slate-200 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('letters')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer shrink-0 ${
              activeTab === 'letters'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Alifbo ({ALL_ALPHABET_LETTERS.length})
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer shrink-0 ${
              activeTab === 'rules'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Oʻqish qoidalari ({READING_RULES.length})
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'quiz'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>Oʻqish mashqi ({ALPHABET_QUIZ.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'letters' && (
            <>
              {/* Filter Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'Barchasi (33)' },
                    { id: 'familiar', label: 'Tanish (5)' },
                    { id: 'false_friends', label: 'Chalgʻituvchi (7)' },
                    { id: 'new', label: 'Yangi (21)' },
                  ] as const
                ).map((chip) => {
                  const active = letterFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      onClick={() => setLetterFilter(chip.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {/* Letter Groups */}
              <div className="space-y-6">
                {visibleGroups.map((group) => (
                  <section key={group.id} className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm sm:text-base font-black text-slate-900">
                          {group.title}
                        </h4>
                        <p className="text-xs text-slate-500">{group.subtitle}</p>
                      </div>
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${GROUP_BADGE_STYLES[group.tone]}`}
                      >
                        {group.badge}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {group.letters.map((letter) => (
                        <div
                          key={letter.upper}
                          className={`p-3.5 rounded-2xl border bg-white shadow-2xs transition-colors flex flex-col justify-between gap-2.5 ${
                            letter.trapNote
                              ? 'border-amber-200 bg-amber-50/30'
                              : 'border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xl shrink-0">
                                {letter.upper}
                                {letter.lower}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-sm font-black text-emerald-700">
                                    [{letter.latinApprox}]
                                  </span>
                                  {letter.trapNote && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                                      <AlertTriangle className="w-3 h-3" />
                                      {letter.trapNote}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-600 mt-1 leading-snug">
                                  {letter.tip}
                                </p>
                              </div>
                            </div>

                            <button
                              onClick={() => speakRussian(letter.audioText, 0.9)}
                              className="p-2 rounded-xl bg-slate-100 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer shrink-0"
                              title={`Tinglash: ${letter.exampleRu}`}
                              aria-label={`Tinglash: ${letter.exampleRu}`}
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 text-xs">
                            <div>
                              <span className="font-extrabold text-slate-900">
                                {letter.exampleRu}
                              </span>{' '}
                              <span className="text-slate-500">[{letter.examplePron}]</span>
                            </div>
                            <span className="font-semibold text-slate-600 shrink-0">
                              — {letter.exampleUz}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-4">
              {READING_RULES.map((rule) => (
                <section
                  key={rule.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-3"
                >
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{rule.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {rule.summary}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {rule.examples.map((ex) => (
                      <div
                        key={ex.ru}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-slate-900 truncate">
                            {ex.ru}
                          </div>
                          <div className="text-xs font-bold text-emerald-700">
                            [{ex.pron}]
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{ex.uz}</div>
                        </div>

                        <button
                          onClick={() => speakRussian(ex.audioText, 0.9)}
                          className="p-1.5 rounded-xl bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer shrink-0"
                          title={`Tinglash: ${ex.ru}`}
                          aria-label={`Tinglash: ${ex.ru}`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="space-y-4">
              {quizFinished ? (
                <div className="p-6 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                    <Award className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900">
                      Oʻqish mashqi yakunlandi!
                    </h4>
                    <p className="text-sm text-slate-600 mt-1">
                      Natija:{' '}
                      <span className="font-black text-emerald-700">
                        {score} / {quizItems.length}
                      </span>{' '}
                      toʻgʻri javob ({Math.round((score / quizItems.length) * 100)}%)
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      onClick={handleRestartQuiz}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Qaytadan boshlash</span>
                    </button>
                    <button
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Yopish
                    </button>
                  </div>
                </div>
              ) : (
                currentQuestion && (
                  <div className="space-y-4">
                    {/* Progress */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>
                          Savol {quizIndex + 1} / {quizItems.length}
                        </span>
                        <span>Toʻgʻri: {score}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{
                            width: `${((quizIndex + (isAnswered ? 1 : 0)) / quizItems.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Question Card */}
                    <div className="p-5 rounded-3xl border border-slate-200 bg-slate-50/70 space-y-3 text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-600">
                        {currentQuestion.kind === 'letter' ? 'Harfni tanish' : 'Soʻzni oʻqish'}
                      </span>
                      <p className="text-sm font-bold text-slate-700">
                        {currentQuestion.promptUz}
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-wide">
                          {currentQuestion.displayRu}
                        </span>
                        {currentQuestion.audioText && (
                          <button
                            onClick={() => speakRussian(currentQuestion.audioText!, 0.9)}
                            className="p-2.5 rounded-2xl bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                            title="Talaffuzni tinglash"
                            aria-label="Talaffuzni tinglash"
                          >
                            <Volume2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentQuestion.shuffledOptions.map((option) => {
                        const isSelected = selectedOption === option;
                        const isRightOption = option === currentQuestion.correctAnswer;

                        let btnStyle =
                          'bg-white border-slate-200 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40';
                        if (isAnswered) {
                          if (isRightOption) {
                            btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-black';
                          } else if (isSelected) {
                            btnStyle = 'bg-rose-50 border-rose-500 text-rose-900';
                          } else {
                            btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-75';
                          }
                        }

                        return (
                          <button
                            key={option}
                            disabled={isAnswered}
                            onClick={() => handleSelectQuizOption(option)}
                            className={`p-3.5 rounded-2xl border-2 text-sm font-bold text-left transition-all flex items-center justify-between gap-2 ${
                              isAnswered ? 'cursor-default' : 'cursor-pointer'
                            } ${btnStyle}`}
                          >
                            <span>{option}</span>
                            {isAnswered && isRightOption && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {isAnswered && isSelected && !isRightOption && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback */}
                    {isAnswered && (
                      <div
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isCurrentCorrect
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50 border-rose-200 text-rose-950'
                        }`}
                      >
                        <div className="text-xs leading-relaxed">
                          <div className="font-black text-sm mb-0.5">
                            {isCurrentCorrect ? 'Toʻgʻri!' : 'Xato!'}
                          </div>
                          <p>{currentQuestion.explanationUz}</p>
                        </div>

                        <button
                          onClick={handleNextQuestion}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0"
                        >
                          {quizIndex + 1 >= quizItems.length ? 'Natijani koʻrish' : 'Keyingi savol'}
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 px-5 sm:px-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            0-dars • Rus kirill alifbosi va oʻqish qoʻllanmasi
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};
