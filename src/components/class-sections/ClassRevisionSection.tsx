import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  FileSpreadsheet,
  NotebookPen,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ClassModule, ClassSectionTab } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { formatDateTimeBn, toBengaliNumber } from '../../utils/formatters';
import { McqExamEngine, ScopedMCQQuestion } from '../McqExamEngine';

interface ClassRevisionSectionProps {
  cls: ClassModule;
  onJumpToSection: (section: ClassSectionTab) => void;
}

export function ClassRevisionSection({
  cls,
  onJumpToSection,
}: ClassRevisionSectionProps) {
  const {
    state,
    savePersonalNote,
    deletePersonalNote,
    toggleClassReminder,
    markWrongAnswerMastered,
  } = useLearning();

  const existingNote = state.notes[cls.id];
  const [noteDraft, setNoteDraft] = useState(existingNote?.content ?? '');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [practicingMistakes, setPracticingMistakes] = useState(false);

  useEffect(() => {
    setNoteDraft(state.notes[cls.id]?.content ?? '');
    setNoteSavedFeedback(false);
    setPracticingMistakes(false);
  }, [cls.id, state.notes]);

  const isReminderScheduled = state.reminders.scheduledClassIds.includes(cls.id);

  // Previous mistakes scoped to this class
  const classMistakes = useMemo(() => {
    return Object.values(state.wrongAnswers)
      .filter((w) => w.classId === cls.id && !w.mastered)
      .map((w) => {
        const question = cls.mcqs.find((q) => q.id === w.questionId);
        return question ? { record: w, question } : null;
      })
      .filter(Boolean) as {
      record: (typeof state.wrongAnswers)[string];
      question: ClassModule['mcqs'][number];
    }[];
  }, [state.wrongAnswers, cls]);

  // Important / bookmarked questions scoped to this class
  const importantQuestions = useMemo(() => {
    const bookmarkedIds = new Set(
      state.bookmarkedQuestions
        .filter((b) => b.classId === cls.id)
        .map((b) => b.questionId)
    );
    return cls.mcqs.filter(
      (q) => q.isImportant || bookmarkedIds.has(q.id)
    );
  }, [cls.mcqs, state.bookmarkedQuestions, cls.id]);

  const handleSaveNote = () => {
    savePersonalNote(cls.id, noteDraft.trim());
    setNoteSavedFeedback(true);
    setTimeout(() => setNoteSavedFeedback(false), 2000);
  };

  if (practicingMistakes && classMistakes.length > 0) {
    const scoped: ScopedMCQQuestion[] = classMistakes.map((m) => ({
      ...m.question,
      classId: cls.id,
      classLabel: cls.title,
    }));

    return (
      <McqExamEngine
        title={`${cls.title} — পূর্ববর্তী ভুল প্রশ্ন অনুশীলন`}
        mode="retry-mistakes"
        classId={cls.id}
        questions={scoped}
        onExit={() => setPracticingMistakes(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Action Cards (Quick Revision + Repeat Quiz + Reminder) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onJumpToSection('quick-revision')}
          className="clay-cream clay-interactive text-left p-5 space-y-2 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-2xl clay-tile-yellow text-[#8C6812] flex items-center justify-center">
            <FileSpreadsheet className="w-4 h-4" />
          </span>
          <div className="text-sm font-bold text-[#1A232D]">
            কুইক রিভিশন শিট
          </div>
          <p className="text-xs text-[#4E5B69] leading-relaxed">
            ২–৩ মিনিটে পুরো অধ্যায়ের সারসংক্ষেপ ও Must Remember ঝালাই করুন।
          </p>
        </button>

        <button
          type="button"
          onClick={() => onJumpToSection('mcq-exam')}
          className="clay-lavender clay-interactive text-left p-5 space-y-2 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-2xl clay-tile-lavender text-[#543B94] flex items-center justify-center">
            <RotateCcw className="w-4 h-4" />
          </span>
          <div className="text-sm font-bold text-[#1A232D]">
            পুনরায় পরীক্ষা দিন
          </div>
          <p className="text-xs text-[#4D4468] leading-relaxed">
            অধ্যায়ের এমসিকিউ পরীক্ষায় পুনরায় অংশ নিয়ে প্রস্তুতি যাচাই করুন।
          </p>
        </button>

        <button
          type="button"
          onClick={() => toggleClassReminder(cls.id)}
          className={`${isReminderScheduled ? 'clay-mint' : 'clay-sky'} clay-interactive text-left p-5 space-y-2 cursor-pointer`}
        >
          <span className={`w-9 h-9 rounded-2xl ${isReminderScheduled ? 'clay-tile-mint text-[#1F6040]' : 'clay-tile-sky text-[#285686]'} flex items-center justify-center`}>
            <Bell className="w-4 h-4" />
          </span>
          <div className="text-sm font-bold text-[#1A232D]">
            {isReminderScheduled
              ? 'রিভিশন তালিকায় যুক্ত আছে'
              : 'রিভিশন রিমাইন্ডারে যুক্ত করুন'}
          </div>
          <p className="text-xs text-[#3F5973] leading-relaxed">
            পরবর্তী পুনরালোচনা সূচিতে এই ক্লাসটি সংরক্ষণ করে রাখুন।
          </p>
        </button>
      </div>

      {/* Previous Mistakes */}
      <section className="clay-peach p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8C4920]/[0.12] pb-3.5">
          <div>
            <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
              পূর্ববর্তী ভুলসমূহ
            </h3>
            <p className="text-xs text-[#6B4B34] tabular-nums">
              অমীমাংসিত ভুল প্রশ্ন: {toBengaliNumber(classMistakes.length)}টি
            </p>
          </div>
          {classMistakes.length > 0 && (
            <button
              type="button"
              onClick={() => setPracticingMistakes(true)}
              className="clay-btn-dark px-4 py-2 text-xs font-semibold rounded-full cursor-pointer"
            >
              ভুল প্রশ্ন অনুশীলন করুন
            </button>
          )}
        </div>

        {classMistakes.length === 0 ? (
          <p className="text-sm text-[#5B4230]">
            এই ক্লাসে এখনো কোনো ভুল উত্তর রেকর্ড হয়নি। এমসিকিউ পরীক্ষায় ভুল হলে
            সেগুলো এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।
          </p>
        ) : (
          <div className="divide-y divide-[#8C4920]/[0.1]">
            {classMistakes.map(({ record, question }) => (
              <div key={record.key} className="py-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1A232D]">
                    {question.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => markWrongAnswerMastered(cls.id, question.id)}
                    className="clay-pill px-3 py-1 rounded-full text-xs font-semibold text-[#1D5B49] whitespace-nowrap cursor-pointer"
                  >
                    আয়ত্ত হয়েছে
                  </button>
                </div>
                <p className="text-xs font-semibold text-[#1F6040]">
                  সঠিক উত্তর: {question.options[question.correctIndex]}
                </p>
                <p className="text-xs text-[#5B4230] leading-relaxed">
                  {question.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Important Questions */}
      <section className="clay-blush p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#8E3D58]/[0.12] pb-3.5">
          <div>
            <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
              গুরুত্বপূর্ণ ও সংরক্ষিত প্রশ্ন
            </h3>
            <p className="text-xs text-[#694957] tabular-nums">
              মোট {toBengaliNumber(importantQuestions.length)}টি প্রশ্ন
            </p>
          </div>
          <Bookmark className="w-4 h-4 text-[#8E3D58]" />
        </div>

        {importantQuestions.length === 0 ? (
          <p className="text-sm text-[#694957]">
            ক্লাসের গুরুত্বপূর্ণ বা আপনার বুকমার্ক করা প্রশ্নগুলো এখানে
            প্রদর্শিত হবে।
          </p>
        ) : (
          <div className="divide-y divide-[#8E3D58]/[0.1]">
            {importantQuestions.map((q) => (
              <div key={q.id} className="py-4 space-y-1.5">
                <p className="text-sm font-semibold text-[#1A232D]">{q.question}</p>
                <p className="text-xs font-semibold text-[#1F6040]">
                  সঠিক উত্তর: {q.options[q.correctIndex]}
                </p>
                <p className="text-xs text-[#5E414E] leading-relaxed">
                  {q.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Personal Notes for this Class */}
      <section className="clay-yellow p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8C6D1E]/[0.14] pb-3.5">
          <div className="flex items-center gap-2">
            <NotebookPen className="w-4 h-4 text-[#755A14]" />
            <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
              এই ক্লাসের ব্যক্তিগত নোট
            </h3>
          </div>
          {existingNote?.updatedAt && (
            <span className="text-xs text-[#69551D] tabular-nums">
              সর্বশেষ সংরক্ষণ: {formatDateTimeBn(existingNote.updatedAt)}
            </span>
          )}
        </div>

        <textarea
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          rows={5}
          placeholder="এই ক্লাস সম্পর্কে আপনার ব্যক্তিগত নোট, স্মরণীয় পয়েন্ট বা প্রশ্ন লিখে রাখুন..."
          className="w-full rounded-2xl clay-inset p-4 text-sm text-[#1A232D] placeholder:text-[#7D7458] leading-relaxed resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveNote}
              className="clay-btn-dark px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
            >
              নোট সংরক্ষণ করুন
            </button>
            {noteSavedFeedback && (
              <span className="text-xs font-semibold text-[#1F6040]">সংরক্ষিত হয়েছে</span>
            )}
          </div>

          {existingNote && (
            <button
              type="button"
              onClick={() => {
                deletePersonalNote(cls.id);
                setNoteDraft('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#69551D] hover:text-rose-700 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              নোট মুছুন
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
