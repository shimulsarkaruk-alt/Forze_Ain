import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ExamAnswerRecord, ExamAttempt, MCQQuestion } from '../types/curriculum';
import { useLearning } from '../context/LearningContext';
import { formatDateTimeBn, toBengaliNumber } from '../utils/formatters';

export interface ScopedMCQQuestion extends MCQQuestion {
  classId: string;
  classLabel?: string;
}

interface McqExamEngineProps {
  title: string;
  mode: 'class' | 'retry-mistakes' | 'mock';
  classId?: string;
  questions: ScopedMCQQuestion[];
  previousAttempts?: ExamAttempt[];
  onFinishAttempt?: (attempt: ExamAttempt) => void;
  onExit?: () => void;
}

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'] as const;

export function McqExamEngine({
  title,
  mode,
  classId,
  questions,
  previousAttempts = [],
  onFinishAttempt,
  onExit,
}: McqExamEngineProps) {
  const { recordExamAttempt, toggleQuestionBookmark, isQuestionBookmarked } =
    useLearning();

  const [activeQuestions, setActiveQuestions] =
    useState<ScopedMCQQuestion[]>(questions);
  const [activeMode, setActiveMode] = useState<'class' | 'retry-mistakes' | 'mock'>(
    mode
  );
  const [phase, setPhase] = useState<'intro' | 'active' | 'results'>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [lastAttempt, setLastAttempt] = useState<ExamAttempt | null>(null);

  const currentQuestion = activeQuestions[currentIndex];
  const answeredCount = useMemo(
    () =>
      activeQuestions.filter((q) => selections[`${q.classId}::${q.id}`] !== undefined)
        .length,
    [activeQuestions, selections]
  );

  const startSession = (
    targetQuestions: ScopedMCQQuestion[],
    sessionMode: 'class' | 'retry-mistakes' | 'mock'
  ) => {
    setActiveQuestions(targetQuestions);
    setActiveMode(sessionMode);
    setSelections({});
    setCurrentIndex(0);
    setLastAttempt(null);
    setPhase('active');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    const key = `${currentQuestion.classId}::${currentQuestion.id}`;
    setSelections((prev) => ({ ...prev, [key]: optionIndex }));
  };

  const handleSubmitExam = () => {
    const answers: ExamAnswerRecord[] = activeQuestions.map((q) => {
      const key = `${q.classId}::${q.id}`;
      const selectedIndex = selections[key] ?? -1;
      const isCorrect = selectedIndex === q.correctIndex;
      return {
        questionId: q.id,
        classId: q.classId,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
      };
    });

    const score = answers.filter((a) => a.isCorrect).length;
    const totalQuestions = activeQuestions.length;
    const percentage =
      totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const wrongQuestionIds = answers
      .filter((a) => !a.isCorrect)
      .map((a) => `${a.classId}::${a.questionId}`);

    const saved = recordExamAttempt({
      mode: activeMode,
      classId,
      title,
      score,
      totalQuestions,
      percentage,
      answers,
      wrongQuestionIds,
    });

    setLastAttempt(saved);
    setPhase('results');
    onFinishAttempt?.(saved);
  };

  const handleRetryWrong = () => {
    if (!lastAttempt) return;
    const wrongSet = new Set(lastAttempt.wrongQuestionIds);
    const wrongQuestions = activeQuestions.filter((q) =>
      wrongSet.has(`${q.classId}::${q.id}`)
    );
    if (wrongQuestions.length > 0) {
      startSession(wrongQuestions, 'retry-mistakes');
    }
  };

  /* ---------------- PHASE 1: INTRO & ATTEMPT HISTORY ---------------- */
  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        <div className="clay-sky p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#285686]">মূল্যায়ন পরীক্ষা</p>
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#1A232D]">
              {title}
            </h3>
            <p className="text-sm text-[#3F5973] max-w-2xl leading-relaxed">
              মোট {toBengaliNumber(questions.length)}টি বহুনির্বাচনী প্রশ্ন। একবারে
              একটি করে প্রশ্ন প্রদর্শিত হবে। সকল প্রশ্নের উত্তর সম্পন্ন করে জমা
              দেওয়ার পরই সঠিক উত্তর ও ব্যাখ্যা দেখা যাবে।
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#285686]/[0.12] pt-5 text-sm">
            <div className="clay-inset rounded-2xl p-3.5">
              <span className="block text-xs text-[#43607E]">প্রশ্ন সংখ্যা</span>
              <span className="mt-1 block text-[#1A232D] font-bold tabular-nums">
                {toBengaliNumber(questions.length)}টি প্রশ্ন
              </span>
            </div>
            <div className="clay-inset rounded-2xl p-3.5">
              <span className="block text-xs text-[#43607E]">পরীক্ষার নিয়ম</span>
              <span className="mt-1 block text-[#1A232D] font-bold">
                শেষে ফলাফল ও ব্যাখ্যা
              </span>
            </div>
            <div className="clay-inset rounded-2xl p-3.5">
              <span className="block text-xs text-[#43607E]">পূর্ববর্তী অংশগ্রহণ</span>
              <span className="mt-1 block text-[#1A232D] font-bold tabular-nums">
                {toBengaliNumber(previousAttempts.length)} বার
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => startSession(questions, mode)}
              className="clay-btn-dark px-6 py-2.5 text-sm font-semibold rounded-full cursor-pointer whitespace-nowrap"
            >
              পরীক্ষা শুরু করুন
            </button>
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="clay-pill px-5 py-2.5 text-sm font-semibold rounded-full text-[#1A232D] cursor-pointer whitespace-nowrap"
              >
                ফিরে যান
              </button>
            )}
          </div>
        </div>

        {previousAttempts.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#1D5B49]">
              পূর্ববর্তী পরীক্ষার ফলাফল
            </h4>
            <div className="clay-white overflow-hidden">
              {/* Mobile stacked layout — zero horizontal scroll */}
              <div className="md:hidden divide-y divide-[#1A232D]/[0.07]">
                {previousAttempts.slice(0, 8).map((att) => (
                  <div
                    key={att.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1A232D]">
                        {att.mode === 'retry-mistakes'
                          ? 'ভুল প্রশ্ন অনুশীলন'
                          : 'অধ্যায় পরীক্ষা'}
                      </p>
                      <p className="text-xs text-[#697685] tabular-nums">
                        {formatDateTimeBn(att.completedAt)}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <p className="text-sm font-bold text-[#1A232D] tabular-nums">
                        {toBengaliNumber(att.score)} /{' '}
                        {toBengaliNumber(att.totalQuestions)}
                      </p>
                      <p className="text-xs font-bold text-[#8C4920] tabular-nums">
                        {toBengaliNumber(att.percentage)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop full-width wrapping table */}
              <table className="hidden md:table w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="bg-white/60 border-b border-[#1A232D]/[0.08] text-xs text-[#4E5B69]">
                    <th className="py-3 px-4 font-semibold w-[34%]">তারিখ ও সময়</th>
                    <th className="py-3 px-4 font-semibold w-[28%]">ধরন</th>
                    <th className="py-3 px-4 font-semibold w-[20%]">প্রাপ্ত নম্বর</th>
                    <th className="py-3 px-4 font-semibold w-[18%]">শতাংশ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A232D]/[0.06]">
                  {previousAttempts.slice(0, 8).map((att) => (
                    <tr key={att.id} className="text-[#1A232D]">
                      <td className="py-3 px-4 text-xs text-[#4E5B69] tabular-nums break-words">
                        {formatDateTimeBn(att.completedAt)}
                      </td>
                      <td className="py-3 px-4 text-xs break-words">
                        {att.mode === 'retry-mistakes'
                          ? 'ভুল প্রশ্ন অনুশীলন'
                          : 'অধ্যায় পরীক্ষা'}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-semibold text-[#1A232D]">
                        {toBengaliNumber(att.score)} /{' '}
                        {toBengaliNumber(att.totalQuestions)}
                      </td>
                      <td className="py-3 px-4 tabular-nums font-bold text-[#8C4920]">
                        {toBengaliNumber(att.percentage)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ---------------- PHASE 2: ACTIVE SINGLE-QUESTION VIEW ---------------- */
  if (phase === 'active' && currentQuestion) {
    const qKey = `${currentQuestion.classId}::${currentQuestion.id}`;
    const selectedOption = selections[qKey];
    const isLast = currentIndex === activeQuestions.length - 1;
    const progressPercent = Math.round(
      ((currentIndex + 1) / activeQuestions.length) * 100
    );

    return (
      <div className="clay-cream p-5 sm:p-8 space-y-6">
        {/* Progress Header */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5B69]">
            <span className="tabular-nums font-medium">
              প্রশ্ন {toBengaliNumber(currentIndex + 1)} /{' '}
              {toBengaliNumber(activeQuestions.length)}
              {currentQuestion.classLabel ? ` · ${currentQuestion.classLabel}` : ''}
            </span>
            <span className="tabular-nums font-bold text-[#8C4920]">
              উত্তর প্রদান: {toBengaliNumber(answeredCount)} /{' '}
              {toBengaliNumber(activeQuestions.length)}
            </span>
          </div>
          <div className="h-2.5 w-full clay-inset rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3D8D60] to-[#1D5B49] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Prompt */}
        <div className="pt-2">
          <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#1A232D] leading-relaxed">
            {currentQuestion.question}
          </h3>
        </div>

        {/* Four Options (No answer reveal until final submission) */}
        <div className="space-y-3" role="radiogroup" aria-label="উত্তরের অপশনসমূহ">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-2xl transition-all duration-150 flex items-start gap-3.5 min-h-[54px] cursor-pointer ${
                  isSelected
                    ? 'clay-tile-mint text-[#1A232D] font-semibold'
                    : 'clay-pill text-[#2C3845]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#1D5B49] text-white'
                      : 'clay-inset text-[#4E5B69]'
                  }`}
                >
                  {OPTION_LABELS[idx]}
                </span>
                <span className="text-sm sm:text-[15px] leading-relaxed">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#1A232D]/[0.08]">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="clay-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-[#4E5B69] hover:text-[#1A232D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            পূর্ববর্তী
          </button>

          {!isLast ? (
            <button
              type="button"
              disabled={selectedOption === undefined}
              onClick={() =>
                setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))
              }
              className="clay-btn-dark inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-full disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              পরবর্তী প্রশ্ন
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={answeredCount < activeQuestions.length}
              onClick={handleSubmitExam}
              className="clay-btn-dark inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-full disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              পরীক্ষা জমা দিন
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- PHASE 3: RESULTS & FULL EXPLANATION REVIEW ---------------- */
  if (phase === 'results' && lastAttempt) {
    const wrongCount = lastAttempt.totalQuestions - lastAttempt.score;

    return (
      <div className="space-y-6">
        {/* Score Summary Panel */}
        <div className="clay-mint p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1F6040]/[0.12] pb-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#1F6040]">পরীক্ষার ফলাফল</p>
              <h3 className="font-editorial text-2xl font-bold text-[#1A232D]">
                {title}
              </h3>
            </div>
            <div className="text-left sm:text-right">
              <div className="font-editorial text-4xl font-bold text-[#1D5B49] tabular-nums">
                {toBengaliNumber(lastAttempt.score)} /{' '}
                {toBengaliNumber(lastAttempt.totalQuestions)}
              </div>
              <p className="text-xs font-semibold text-[#2F6A48] tabular-nums mt-1">
                সঠিকতার হার: {toBengaliNumber(lastAttempt.percentage)}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 text-sm">
            <div className="clay-inset rounded-2xl p-3.5">
              <span className="block text-xs text-[#4E5B69]">সঠিক উত্তর</span>
              <span className="mt-1 block text-[#1F6040] font-bold tabular-nums">
                {toBengaliNumber(lastAttempt.score)}টি
              </span>
            </div>
            <div className="clay-inset rounded-2xl p-3.5">
              <span className="block text-xs text-[#4E5B69]">ভুল উত্তর</span>
              <span className="mt-1 block text-[#A53E4D] font-bold tabular-nums">
                {toBengaliNumber(wrongCount)}টি
              </span>
            </div>
            <div className="clay-inset rounded-2xl p-3.5">
              <span className="block text-xs text-[#4E5B69]">সময়কাল</span>
              <span className="mt-1 block text-[#1A232D] text-xs font-medium tabular-nums">
                {formatDateTimeBn(lastAttempt.completedAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={handleRetryWrong}
                className="clay-btn-dark inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                ভুল প্রশ্নগুলো আবার অনুশীলন করুন ({toBengaliNumber(wrongCount)})
              </button>
            )}
            <button
              type="button"
              onClick={() => startSession(questions, mode)}
              className="clay-pill px-5 py-2.5 text-sm font-semibold rounded-full text-[#1A232D] cursor-pointer whitespace-nowrap"
            >
              পুনরায় সম্পূর্ণ পরীক্ষা দিন
            </button>
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="clay-pill px-4 py-2.5 text-sm font-medium rounded-full text-[#4E5B69] cursor-pointer"
              >
                ফিরে যান
              </button>
            )}
          </div>
        </div>

        {/* Detailed Answer & Explanation Breakdown */}
        <div className="space-y-4">
          <h4 className="font-editorial text-lg font-bold text-[#1A232D]">
            উত্তরপত্র ও সংক্ষিপ্ত ব্যাখ্যা
          </h4>
          {activeQuestions.map((q, index) => {
            const ans = lastAttempt.answers[index];
            const isCorrect = ans?.isCorrect ?? false;
            const bookmarked = isQuestionBookmarked(q.classId, q.id);

            return (
              <div
                key={`${q.classId}::${q.id}`}
                className="clay-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#697685] tabular-nums font-medium">
                        প্রশ্ন {toBengaliNumber(index + 1)}
                      </span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1F6040]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          সঠিক উত্তর
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#A53E4D]">
                          <XCircle className="w-3.5 h-3.5" />
                          ভুল উত্তর
                        </span>
                      )}
                    </div>
                    <p className="text-[15px] font-semibold text-[#1A232D] leading-relaxed">
                      {q.question}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleQuestionBookmark(q.classId, q.id)}
                    aria-label={bookmarked ? 'বুকমার্ক সরান' : 'গুরুত্বপূর্ণ প্রশ্ন হিসেবে সংরক্ষণ করুন'}
                    className={`p-2 rounded-full transition-all shrink-0 cursor-pointer ${
                      bookmarked
                        ? 'clay-tile-blush text-[#8E3D58]'
                        : 'clay-pill text-[#697685] hover:text-[#1A232D]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {q.options.map((opt, optIdx) => {
                    const isUserChoice = ans?.selectedIndex === optIdx;
                    const isRightAnswer = q.correctIndex === optIdx;

                    let style = 'clay-inset text-[#4E5B69]';
                    if (isRightAnswer) {
                      style = 'clay-tile-mint text-[#164A2E] font-semibold';
                    } else if (isUserChoice && !isRightAnswer) {
                      style = 'clay-tile-blush text-[#7A233A]';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-2xl flex items-start gap-2.5 ${style}`}
                      >
                        <span className="text-xs font-bold mt-0.5 shrink-0">
                          {OPTION_LABELS[optIdx]}.
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[#1A232D]/[0.07] text-sm text-[#2C3845] leading-relaxed">
                  <span className="text-xs font-bold text-[#8C4920] block mb-1">
                    সংক্ষিপ্ত ব্যাখ্যা
                  </span>
                  {q.explanation}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
