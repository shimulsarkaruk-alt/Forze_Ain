import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ClipboardList,
} from 'lucide-react';
import {
  AppRoute,
  ClassSectionTab,
  ClassStudyStatus,
} from '../types/curriculum';
import { getAdjacentClasses, getClassById } from '../data/classes';
import { getCategoryNameBn } from '../data/categories';
import { getCategoryClayTheme } from '../utils/categoryTheme';
import { useLearning } from '../context/LearningContext';
import {
  formatClassNumberBn,
  formatClassNumberEn,
  getStatusLabelBn,
  toBengaliNumber,
} from '../utils/formatters';
import { OverviewSection } from '../components/class-sections/OverviewSection';
import { DetailedStudySection } from '../components/class-sections/DetailedStudySection';
import { QuickRevisionSection } from '../components/class-sections/QuickRevisionSection';
import { ClassRevisionSection } from '../components/class-sections/ClassRevisionSection';
import { McqExamEngine, ScopedMCQQuestion } from '../components/McqExamEngine';

interface ClassDetailPageProps {
  classId: string;
  initialSection?: ClassSectionTab;
  onNavigate: (route: AppRoute) => void;
}

const SECTION_TABS: { id: ClassSectionTab; label: string }[] = [
  { id: 'overview', label: 'পরিচিতি' },
  { id: 'detailed-study', label: 'বিস্তারিত পাঠ' },
  { id: 'quick-revision', label: 'কুইক রিভিশন' },
  { id: 'mcq-exam', label: 'এমসিকিউ পরীক্ষা' },
  { id: 'revision', label: 'রিভিশন ও নোট' },
];

export function ClassDetailPage({
  classId,
  initialSection = 'overview',
  onNavigate,
}: ClassDetailPageProps) {
  const cls = getClassById(classId);
  const { previous, next } = getAdjacentClasses(classId);
  const {
    state,
    getClassProgress,
    markClassVisited,
    setClassStatus,
    toggleClassBookmark,
    isClassBookmarked,
  } = useLearning();

  const [activeTab, setActiveTab] = useState<ClassSectionTab>(initialSection);
  const [focusedTopicId, setFocusedTopicId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    setActiveTab(initialSection);
    setFocusedTopicId(undefined);
  }, [classId, initialSection]);

  useEffect(() => {
    if (cls) {
      markClassVisited(cls.id, cls.isPublished);
    }
  }, [cls, markClassVisited]);

  const classAttempts = useMemo(
    () => state.examAttempts.filter((a) => a.classId === classId),
    [state.examAttempts, classId]
  );

  if (!cls) {
    return (
      <div className="clay-white p-10 text-center space-y-4">
        <h1 className="font-editorial text-xl font-bold text-[#1A232D]">
          ক্লাসটি পাওয়া যায়নি
        </h1>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'classes', category: 'all' })}
          className="clay-btn-dark px-5 py-2.5 text-sm font-semibold rounded-full cursor-pointer"
        >
          সকল ক্লাসে ফিরে যান
        </button>
      </div>
    );
  }

  const progress = getClassProgress(cls.id);
  const bookmarked = isClassBookmarked(cls.id);
  const theme = getCategoryClayTheme(cls.category);

  const handleJumpToSection = (section: ClassSectionTab, topicId?: string) => {
    setFocusedTopicId(topicId);
    setActiveTab(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scopedMcqs: ScopedMCQQuestion[] = cls.mcqs.map((q) => ({
    ...q,
    classId: cls.id,
    classLabel: `ক্লাস ${formatClassNumberBn(cls.number)}`,
  }));

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Top Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'classes', category: 'all' })}
          className="clay-pill inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#1A232D] rounded-full cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#1D5B49]" />
          সকল ক্লাস
        </button>

        <div className="flex items-center gap-2.5">
          {cls.isPublished && (
            <label className="flex items-center gap-2 text-xs font-medium text-[#4E5B69]">
              <span className="hidden sm:inline">অগ্রগতি:</span>
              <select
                aria-label="ক্লাসের অগ্রগতি অবস্থা"
                value={progress.status}
                onChange={(e) =>
                  setClassStatus(cls.id, e.target.value as ClassStudyStatus)
                }
                className="clay-pill rounded-full px-3.5 py-2 text-xs font-semibold text-[#1A232D] cursor-pointer"
              >
                <option value="not-started">শুরু হয়নি</option>
                <option value="in-progress">অধ্যয়ন চলমান</option>
                <option value="completed">সম্পন্ন</option>
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={() => toggleClassBookmark(cls.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
              bookmarked
                ? 'clay-tile-blush text-[#8E3D58]'
                : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
            }`}
          >
            <Bookmark
              className="w-3.5 h-3.5"
              fill={bookmarked ? 'currentColor' : 'none'}
            />
            {bookmarked ? 'বুকমার্ককৃত' : 'বুকমার্ক'}
          </button>
        </div>
      </div>

      {/* Class Identity Header */}
      <header className={`${cls.isPublished ? theme.cardClass : 'clay-white'} p-6 sm:p-7 flex items-start gap-4 sm:gap-5`}>
        <span
          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${cls.isPublished ? theme.tileClass : 'clay-tile'} ${theme.accentText} font-editorial text-2xl sm:text-3xl font-bold tabular-nums flex items-center justify-center shrink-0`}
        >
          {formatClassNumberBn(cls.number)}
        </span>
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <span className={`${theme.accentText} font-semibold`}>
              Class {formatClassNumberEn(cls.number)}
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className="text-[#4E5B69] font-medium">
              {getCategoryNameBn(cls.category)}
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span
              className={
                !cls.isPublished
                  ? 'text-[#697685]'
                  : progress.status === 'completed'
                    ? 'text-[#1F6040] font-semibold'
                    : 'text-[#1D5B49] font-semibold'
              }
            >
              {getStatusLabelBn(cls.isPublished, progress.status)}
            </span>
          </div>

          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1A232D] leading-snug">
            {cls.isPublished && cls.title ? cls.title : 'Untitled'}
          </h1>

          {cls.subtitle && (
            <p className="text-sm text-[#4E5B69] max-w-2xl leading-relaxed">
              {cls.subtitle}
            </p>
          )}
        </div>
      </header>

      {/* Five-Section Standard Template Tab Bar */}
      <div
        role="tablist"
        aria-label="ক্লাস সেকশনসমূহ"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {SECTION_TABS.map((tab) => {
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

      {/* Active Section Content */}
      <div className="min-h-[360px]">
        {activeTab === 'overview' && (
          <OverviewSection
            cls={cls}
            completedTopicIds={progress.completedTopicIds}
            onJumpToSection={handleJumpToSection}
          />
        )}

        {activeTab === 'detailed-study' && (
          <DetailedStudySection
            cls={cls}
            initialExpandedTopicId={focusedTopicId}
          />
        )}

        {activeTab === 'quick-revision' && <QuickRevisionSection cls={cls} />}

        {activeTab === 'mcq-exam' &&
          (cls.isPublished && scopedMcqs.length > 0 ? (
            <McqExamEngine
              title={`ক্লাস ${formatClassNumberBn(cls.number)} — ${cls.title}`}
              mode="class"
              classId={cls.id}
              questions={scopedMcqs}
              previousAttempts={classAttempts}
            />
          ) : (
            <div className="space-y-6">
              <div className="clay-cream p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#8C4920]">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  <span>এমসিকিউ মূল্যায়ন পরীক্ষা · কনটেন্ট অপেক্ষমাণ</span>
                </div>
                <h2 className="font-editorial text-xl font-bold text-[#1A232D]">
                  ক্লাস {formatClassNumberBn(cls.number)}-এর এমসিকিউ পরীক্ষা কাঠামো
                  প্রস্তুত
                </h2>
                <p className="text-sm text-[#4E5B69] max-w-2xl leading-relaxed">
                  PDF স্টাডি শিট যুক্ত হওয়ার পর এই অধ্যায়ের ওপর ভিত্তি করে
                  ৮–১০টি মানসম্মত বহুনির্বাচনী প্রশ্ন এখানে সক্রিয় হবে।
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#1A232D]/[0.08] text-xs text-[#4E5B69]">
                  <div className="space-y-1">
                    <span className="text-[#1D5B49] font-semibold block">
                      একবারে ১টি প্রশ্ন
                    </span>
                    <p className="leading-relaxed">
                      প্রতিটি প্রশ্নে ৪টি অপশন থাকবে এবং এক এক করে উত্তর নির্বাচন
                      করতে হবে।
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[#1D5B49] font-semibold block">
                      সম্পূর্ণ শেষে ফলাফল
                    </span>
                    <p className="leading-relaxed">
                      সব প্রশ্ন শেষ না হওয়া পর্যন্ত সঠিক উত্তর প্রদর্শিত হবে না।
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[#1D5B49] font-semibold block">
                      সংক্ষিপ্ত ব্যাখ্যা
                    </span>
                    <p className="leading-relaxed">
                      পরীক্ষা শেষে প্রতিটি প্রশ্নের সঠিক উত্তর ও ব্যাখ্যা দেখা যাবে।
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[#1D5B49] font-semibold block">
                      ভুল প্রশ্ন পুনঃঅনুশীলন
                    </span>
                    <p className="leading-relaxed">
                      ভুল উত্তরগুলো আলাদা করে পুনরায় অনুশীলন এবং স্কোর সংরক্ষণ করা
                      যাবে।
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}

        {activeTab === 'revision' && (
          <ClassRevisionSection
            cls={cls}
            onJumpToSection={handleJumpToSection}
          />
        )}
      </div>

      {/* Sequential Class Navigation Footer */}
      <nav
        aria-label="পূর্ববর্তী ও পরবর্তী ক্লাস"
        className="pt-4 flex items-center justify-between gap-4"
      >
        {previous ? (
          <button
            type="button"
            onClick={() =>
              onNavigate({
                page: 'class-detail',
                classId: previous.id,
                section: 'overview',
              })
            }
            className="clay-pill inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-left text-xs sm:text-sm font-medium text-[#1A232D] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#1D5B49] shrink-0" />
            <span className="truncate max-w-[160px] sm:max-w-[260px]">
              ক্লাস {formatClassNumberBn(previous.number)}
              {previous.isPublished && previous.title ? ` · ${previous.title}` : ''}
            </span>
          </button>
        ) : (
          <span />
        )}

        <span className="text-xs font-semibold text-[#697685] tabular-nums hidden sm:inline">
          {toBengaliNumber(cls.number)} / ২৭
        </span>

        {next ? (
          <button
            type="button"
            onClick={() =>
              onNavigate({
                page: 'class-detail',
                classId: next.id,
                section: 'overview',
              })
            }
            className="clay-pill inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-right text-xs sm:text-sm font-medium text-[#1A232D] cursor-pointer"
          >
            <span className="truncate max-w-[160px] sm:max-w-[260px]">
              ক্লাস {formatClassNumberBn(next.number)}
              {next.isPublished && next.title ? ` · ${next.title}` : ''}
            </span>
            <ArrowRight className="w-4 h-4 text-[#1D5B49] shrink-0" />
          </button>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
