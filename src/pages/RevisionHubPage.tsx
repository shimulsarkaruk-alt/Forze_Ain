import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Download,
  FileSpreadsheet,
  NotebookPen,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AppRoute,
  ReminderFrequency,
  RevisionHubTab,
} from '../types/curriculum';
import { useLearning } from '../context/LearningContext';
import { ALL_CLASSES, getClassById, getPublishedClasses } from '../data/classes';
import { getCategoryNameBn } from '../data/categories';
import {
  formatClassNumberBn,
  formatDateTimeBn,
  toBengaliNumber,
} from '../utils/formatters';
import { McqExamEngine, ScopedMCQQuestion } from '../components/McqExamEngine';

interface RevisionHubPageProps {
  initialTab?: RevisionHubTab;
  onNavigate: (route: AppRoute) => void;
}

const HUB_TABS: { id: RevisionHubTab; label: string }[] = [
  { id: 'quick-sheets', label: 'কুইক রিভিশন' },
  { id: 'bookmarks', label: 'বুকমার্ক' },
  { id: 'notes', label: 'ব্যক্তিগত নোটস' },
  { id: 'mistakes', label: 'ভুল উত্তরের তালিকা' },
  { id: 'reminders', label: 'রিমাইন্ডার ও ডেটা' },
];

export function RevisionHubPage({
  initialTab = 'quick-sheets',
  onNavigate,
}: RevisionHubPageProps) {
  const {
    state,
    toggleClassBookmark,
    savePersonalNote,
    deletePersonalNote,
    markWrongAnswerMastered,
    updateReminderSettings,
    toggleClassReminder,
    exportBackup,
    importBackup,
    resetAllProgress,
  } = useLearning();

  const [activeTab, setActiveTab] = useState<RevisionHubTab>(initialTab);
  const [noteClassId, setNoteClassId] = useState<string>('class-01');
  const [noteDraft, setNoteDraft] = useState<string>(
    () => state.notes['class-01']?.content ?? ''
  );
  const [noteStatusMsg, setNoteStatusMsg] = useState<string>('');
  const [practicingMistakes, setPracticingMistakes] = useState(false);

  // Backup/Reset state (inline confirmation, no window.alert/confirm)
  const [importText, setImportText] = useState('');
  const [backupFeedback, setBackupFeedback] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);

  const publishedClasses = useMemo(() => getPublishedClasses(), []);

  const bookmarkedClasses = useMemo(
    () =>
      state.bookmarkedClassIds
        .map((id) => getClassById(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [state.bookmarkedClassIds]
  );

  const allNotes = useMemo(
    () =>
      Object.values(state.notes)
        .filter((n) => n.content.trim().length > 0)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.notes]
  );

  const activeMistakes = useMemo(() => {
    return Object.values(state.wrongAnswers)
      .filter((w) => !w.mastered)
      .map((w) => {
        const cls = getClassById(w.classId);
        const question = cls?.mcqs.find((q) => q.id === w.questionId);
        if (!cls || !question) return null;
        return { record: w, cls, question };
      })
      .filter(Boolean) as {
      record: (typeof state.wrongAnswers)[string];
      cls: NonNullable<ReturnType<typeof getClassById>>;
      question: NonNullable<ReturnType<typeof getClassById>>['mcqs'][number];
    }[];
  }, [state.wrongAnswers]);

  const handleSelectNoteClass = (newClassId: string) => {
    setNoteClassId(newClassId);
    setNoteDraft(state.notes[newClassId]?.content ?? '');
    setNoteStatusMsg('');
  };

  const handleSaveNote = () => {
    savePersonalNote(noteClassId, noteDraft.trim());
    setNoteStatusMsg('নোট সংরক্ষিত হয়েছে');
    setTimeout(() => setNoteStatusMsg(''), 2200);
  };

  const handleDownloadBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `forze-ain-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupFeedback('ব্যাকআপ ফাইল ডাউনলোড হয়েছে।');
  };

  const handleImportJson = () => {
    if (!importText.trim()) return;
    const ok = importBackup(importText.trim());
    if (ok) {
      setImportText('');
      setBackupFeedback('ব্যাকআপ সফলভাবে পুনরুদ্ধার করা হয়েছে।');
    } else {
      setBackupFeedback('সঠিক JSON ফরম্যাট পাওয়া যায়নি।');
    }
  };

  if (practicingMistakes && activeMistakes.length > 0) {
    const questions: ScopedMCQQuestion[] = activeMistakes.map((m) => ({
      ...m.question,
      classId: m.cls.id,
      classLabel: `ক্লাস ${formatClassNumberBn(m.cls.number)}`,
    }));

    return (
      <div className="space-y-6">
        <McqExamEngine
          title="সকল ক্লাসের ভুল প্রশ্ন পুনঃঅনুশীলন"
          mode="retry-mistakes"
          questions={questions}
          onExit={() => setPracticingMistakes(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="clay-lavender p-6 sm:p-7 space-y-2">
        <p className="text-xs font-semibold text-[#543B94]">পুনরালোচনা ও ব্যক্তিগত সংরক্ষণ</p>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1A232D]">
          রিভিশন ও নোটস
        </h1>
        <p className="text-sm text-[#4D4468] max-w-2xl leading-relaxed">
          কুইক রিভিশন শিট, বুকমার্ক, ব্যক্তিগত নোট, ভুল উত্তরের ইতিহাস এবং
          রিভিশন রিমাইন্ডার এক জায়গায় পরিচালনা করুন।
        </p>
      </header>

      {/* Hub Tabs */}
      <div
        role="tablist"
        aria-label="রিভিশন বিভাগসমূহ"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {HUB_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'clay-btn-dark'
                  : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: QUICK REVISION SHEETS */}
      {activeTab === 'quick-sheets' && (
        <section className="space-y-5">
          {publishedClasses.length === 0 ? (
            <div className="clay-cream p-8 space-y-3">
              <FileSpreadsheet className="w-5 h-5 text-[#8C4920]" />
              <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
                কুইক রিভিশন লাইব্রেরি প্রস্তুত রয়েছে
              </h2>
              <p className="text-sm text-[#4E5B69] max-w-xl leading-relaxed">
                প্রতিটি ক্লাসের PDF যুক্ত হওয়ার সাথে সাথে তার ২–৩ মিনিটের কুইক
                রিভিশন শিট এখানে তালিকাভুক্ত হবে। আপনি যেকোনো ক্লাসের ভেতরে গিয়ে
                কুইক রিভিশনের ৭-অংশবিশিষ্ট টেমপ্লেট কাঠামো দেখতে পারেন।
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'class-detail',
                    classId: 'class-01',
                    section: 'quick-revision',
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D5B49] hover:underline pt-1 cursor-pointer"
              >
                ক্লাস ০১-এর কুইক রিভিশন টেমপ্লেট দেখুন
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {publishedClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'class-detail',
                      classId: cls.id,
                      section: 'quick-revision',
                    })
                  }
                  className="clay-white clay-interactive text-left p-5 space-y-3 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs text-[#4E5B69]">
                    <span className="font-bold text-[#8C4920] tabular-nums">
                      ক্লাস {formatClassNumberBn(cls.number)}
                    </span>
                    <span>{getCategoryNameBn(cls.category)}</span>
                  </div>
                  <h3 className="font-editorial text-base sm:text-lg font-bold text-[#1A232D] group-hover:text-[#1D5B49] transition-colors">
                    {cls.title}
                  </h3>
                  <div className="text-xs text-[#697685] pt-2 border-t border-[#1A232D]/[0.07] flex items-center justify-between">
                    <span className="tabular-nums font-medium">
                      Must Remember: {toBengaliNumber(cls.quickRevision.mustRemember.length)}টি
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8C4920] group-hover:text-[#1D5B49]" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: BOOKMARKS */}
      {activeTab === 'bookmarks' && (
        <section className="space-y-5">
          <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
            বুকমার্ক করা ক্লাস ({toBengaliNumber(bookmarkedClasses.length)})
          </h2>

          {bookmarkedClasses.length === 0 ? (
            <div className="clay-blush p-8 space-y-2">
              <Bookmark className="w-5 h-5 text-[#8E3D58]" />
              <p className="text-sm font-medium text-[#1A232D]">
                এখনো কোনো ক্লাস বুকমার্ক করা হয়নি।
              </p>
              <p className="text-xs text-[#694957]">
                সকল ক্লাস তালিকা বা ক্লাস পেজ থেকে বুকমার্ক আইকনে ক্লিক করে
                দ্রুত প্রবেশের জন্য সংরক্ষণ করতে পারবেন।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarkedClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="clay-blush p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#694957]">
                      <span className="font-bold text-[#8E3D58] tabular-nums">
                        ক্লাস {formatClassNumberBn(cls.number)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryNameBn(cls.category)}</span>
                    </div>
                    <p className="font-editorial text-base font-bold text-[#1A232D]">
                      {cls.isPublished && cls.title ? cls.title : 'Untitled'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          page: 'class-detail',
                          classId: cls.id,
                          section: 'overview',
                        })
                      }
                      className="clay-btn-dark px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer"
                    >
                      খুলুন
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleClassBookmark(cls.id)}
                      className="clay-pill px-3.5 py-1.5 text-xs font-medium rounded-full text-[#697685] hover:text-rose-700 cursor-pointer"
                    >
                      সরান
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PERSONAL NOTES */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Note Editor */}
          <section className="lg:col-span-6 clay-yellow p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl clay-tile-yellow text-[#755A14] flex items-center justify-center shrink-0">
                <NotebookPen className="w-4 h-4" />
              </span>
              <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
                ব্যক্তিগত নোট লিখুন বা সম্পাদনা করুন
              </h2>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="note-class-select"
                className="text-xs font-semibold text-[#69551D] block"
              >
                সংশ্লিষ্ট ক্লাস নির্বাচন করুন
              </label>
              <select
                id="note-class-select"
                value={noteClassId}
                onChange={(e) => handleSelectNoteClass(e.target.value)}
                className="w-full rounded-2xl clay-inset px-4 py-2.5 text-sm font-medium text-[#1A232D]"
              >
                {ALL_CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    ক্লাস {formatClassNumberBn(c.number)} —{' '}
                    {c.isPublished && c.title ? c.title : 'Untitled'}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              rows={6}
              placeholder="আপনার ব্যক্তিগত শিক্ষণ নোট এখানে লিখুন..."
              className="w-full rounded-2xl clay-inset p-4 text-sm text-[#1A232D] placeholder:text-[#7D7458] leading-relaxed resize-y"
            />

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="clay-btn-dark px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
                {noteStatusMsg && (
                  <span className="text-xs font-semibold text-[#1F6040]">
                    {noteStatusMsg}
                  </span>
                )}
              </div>
              {state.notes[noteClassId] && (
                <button
                  type="button"
                  onClick={() => {
                    deletePersonalNote(noteClassId);
                    setNoteDraft('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#69551D] hover:text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  মুছুন
                </button>
              )}
            </div>
          </section>

          {/* Saved Notes List */}
          <section className="lg:col-span-6 space-y-4">
            <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
              সংরক্ষিত নোটসমূহ ({toBengaliNumber(allNotes.length)})
            </h2>

            {allNotes.length === 0 ? (
              <div className="clay-white p-6 text-sm text-[#4E5B69]">
                এখনো কোনো ব্যক্তিগত নোট সংরক্ষিত হয়নি।
              </div>
            ) : (
              <div className="space-y-3">
                {allNotes.map((note) => {
                  const cls = getClassById(note.classId);
                  return (
                    <div
                      key={note.classId}
                      className="clay-white p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#8C4920] font-bold">
                          {cls
                            ? `ক্লাস ${formatClassNumberBn(cls.number)} · ${cls.isPublished && cls.title ? cls.title : 'Untitled'}`
                            : note.classId}
                        </span>
                        <span className="text-[#697685] tabular-nums">
                          {formatDateTimeBn(note.updatedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-[#1A232D] whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                      <div className="pt-2 flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => handleSelectNoteClass(note.classId)}
                          className="font-semibold text-[#1D5B49] hover:underline cursor-pointer"
                        >
                          সম্পাদনা করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePersonalNote(note.classId)}
                          className="text-[#697685] hover:text-rose-700 cursor-pointer"
                        >
                          মুছুন
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: WRONG ANSWER HISTORY */}
      {activeTab === 'mistakes' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
                ভুল উত্তরের ইতিহাস ({toBengaliNumber(activeMistakes.length)})
              </h2>
              <p className="text-xs text-[#4E5B69] mt-0.5">
                অধ্যায় এমসিকিউ পরীক্ষায় যেসব প্রশ্নের উত্তর ভুল হয়েছে
              </p>
            </div>

            {activeMistakes.length > 0 && (
              <button
                type="button"
                onClick={() => setPracticingMistakes(true)}
                className="clay-btn-dark inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                ভুল প্রশ্ন অনুশীলন করুন
              </button>
            )}
          </div>

          {activeMistakes.length === 0 ? (
            <div className="clay-mint p-8 space-y-2">
              <p className="text-sm font-semibold text-[#1F6040]">
                বর্তমানে কোনো অমীমাংসিত ভুল উত্তর নেই।
              </p>
              <p className="text-xs text-[#2F6A48]">
                অধ্যায় এমসিকিউ পরীক্ষায় কোনো প্রশ্ন ভুল হলে সেটি ব্যাখ্যাসহ এখানে
                জমা হবে যাতে আপনি পুনরায় অনুশীলন করে আয়ত্ত করতে পারেন।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeMistakes.map(({ record, cls, question }) => (
                <div key={record.key} className="clay-peach p-5 sm:p-6 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#8C4920]">
                      ক্লাস {formatClassNumberBn(cls.number)} · {cls.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        markWrongAnswerMastered(cls.id, question.id)
                      }
                      className="clay-pill px-3 py-1 rounded-full font-semibold text-[#1D5B49] cursor-pointer"
                    >
                      আয়ত্ত হয়েছে চিহ্নিত করুন
                    </button>
                  </div>
                  <p className="text-sm sm:text-[15px] font-semibold text-[#1A232D]">
                    {question.question}
                  </p>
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
      )}

      {/* TAB 5: REVISION REMINDERS & DATA BACKUP */}
      {activeTab === 'reminders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Revision Reminder Ready Architecture */}
          <section className="lg:col-span-7 clay-sky p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#285686]/[0.12] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#285686]">
                  <Bell className="w-4 h-4" />
                  <span>রিভিশন রিমাইন্ডার কাঠামো</span>
                </div>
                <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
                  নিয়মিত পুনরালোচনা সময়সূচি
                </h2>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={state.reminders.enabled}
                onClick={() =>
                  updateReminderSettings({ enabled: !state.reminders.enabled })
                }
                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  state.reminders.enabled
                    ? 'clay-btn-dark'
                    : 'clay-pill text-[#4E5B69]'
                }`}
              >
                {state.reminders.enabled ? 'চালু আছে' : 'চালু করুন'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="reminder-frequency"
                  className="text-xs font-semibold text-[#3B5978] block"
                >
                  রিভিশন বিরতি
                </label>
                <select
                  id="reminder-frequency"
                  value={state.reminders.frequency}
                  onChange={(e) =>
                    updateReminderSettings({
                      frequency: e.target.value as ReminderFrequency,
                    })
                  }
                  className="w-full rounded-2xl clay-inset px-3.5 py-2.5 text-sm font-medium text-[#1A232D]"
                >
                  <option value="daily">প্রতিদিন</option>
                  <option value="every-2-days">প্রতি ২ দিন পর</option>
                  <option value="weekly">সাপ্তাহিক</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reminder-time"
                  className="text-xs font-semibold text-[#3B5978] block"
                >
                  পছন্দের সময়
                </label>
                <input
                  id="reminder-time"
                  type="time"
                  value={state.reminders.preferredTime}
                  onChange={(e) =>
                    updateReminderSettings({ preferredTime: e.target.value })
                  }
                  className="w-full rounded-2xl clay-inset px-3.5 py-2.5 text-sm font-medium text-[#1A232D]"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#285686]/[0.12]">
              <p className="text-xs font-semibold text-[#285686]">
                রিমাইন্ডার তালিকায় যুক্ত ক্লাস (
                {toBengaliNumber(state.reminders.scheduledClassIds.length)}টি)
              </p>

              {state.reminders.scheduledClassIds.length === 0 ? (
                <p className="text-xs text-[#43607E]">
                  যেকোনো ক্লাসের “রিভিশন ও নোট” ট্যাব থেকে ক্লাসটি এই তালিকায়
                  যুক্ত করা যাবে।
                </p>
              ) : (
                <div className="space-y-2">
                  {state.reminders.scheduledClassIds.map((id) => {
                    const cls = getClassById(id);
                    if (!cls) return null;
                    return (
                      <div
                        key={id}
                        className="clay-inset rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="font-medium text-[#1A232D]">
                          ক্লাস {formatClassNumberBn(cls.number)} —{' '}
                          {cls.isPublished && cls.title ? cls.title : 'Untitled'}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleClassReminder(id)}
                          className="text-[#4E5B69] hover:text-rose-700 font-medium cursor-pointer"
                        >
                          সরান
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Local Persistence Backup & Restore */}
          <section className="lg:col-span-5 clay-mint p-6 space-y-5">
            <div className="space-y-1 border-b border-[#1F6040]/[0.12] pb-4">
              <h2 className="font-editorial text-lg font-bold text-[#1A232D]">
                শিক্ষার্থীর ডেটা সংরক্ষণ ও ব্যাকআপ
              </h2>
              <p className="text-xs text-[#2F6A48] leading-relaxed">
                আপনার অগ্রগতি, বুকমার্ক, নোট এবং পরীক্ষার ইতিহাস আপনার
                ব্রাউজারে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকে। প্রয়োজনে JSON ফাইল
                হিসেবে ব্যাকআপ নিতে পারেন।
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="clay-btn-dark w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
              >
                <Download className="w-4 h-4" />
                ব্যাকআপ ডাউনলোড করুন (JSON)
              </button>

              <div className="space-y-2 pt-2">
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={3}
                  placeholder="ব্যাকআপ পুনরুদ্ধার করতে JSON পেস্ট করুন..."
                  className="w-full rounded-2xl clay-inset p-3 text-xs text-[#1A232D] placeholder:text-[#5F7A6A]"
                />
                <button
                  type="button"
                  disabled={!importText.trim()}
                  onClick={handleImportJson}
                  className="clay-pill w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-full text-[#1A232D] disabled:opacity-40 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  ব্যাকআপ ইমপোর্ট করুন
                </button>
              </div>

              {backupFeedback && (
                <p className="text-xs font-semibold text-[#1F6040]">{backupFeedback}</p>
              )}
            </div>

            <div className="pt-4 border-t border-[#1F6040]/[0.12]">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-medium text-[#4A6455] hover:text-rose-700 transition-colors cursor-pointer"
                >
                  সকল স্থানীয় অগ্রগতি রিসেট করুন
                </button>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-rose-700">
                    নিশ্চিত হলে সকল অগ্রগতি, নোট ও ফলাফল মুছে যাবে।
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetAllProgress();
                        setConfirmReset(false);
                        setBackupFeedback('সকল ডেটা রিসেট করা হয়েছে।');
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-full bg-rose-100 text-rose-800 hover:bg-rose-200 cursor-pointer"
                    >
                      হ্যাঁ, মুছে ফেলুন
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="clay-pill px-3.5 py-1.5 text-xs font-semibold rounded-full text-[#4E5B69] cursor-pointer"
                    >
                      বাতিল
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
