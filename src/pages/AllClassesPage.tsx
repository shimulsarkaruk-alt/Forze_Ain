import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { AppRoute, CategoryId } from '../types/curriculum';
import { ALL_CLASSES, TOTAL_CURRICULUM_CLASSES } from '../data/classes';
import { CATEGORIES, getCategoryNameBn } from '../data/categories';
import { getCategoryClayTheme } from '../utils/categoryTheme';
import { useLearning } from '../context/LearningContext';
import {
  formatClassNumberBn,
  formatClassNumberEn,
  getStatusLabelBn,
  toBengaliNumber,
} from '../utils/formatters';

interface AllClassesPageProps {
  initialCategory?: CategoryId | 'all';
  onNavigate: (route: AppRoute) => void;
}

type StatusFilter = 'all' | 'pending' | 'not-started' | 'in-progress' | 'completed';

export function AllClassesPage({
  initialCategory = 'all',
  onNavigate,
}: AllClassesPageProps) {
  const {
    getClassProgress,
    toggleClassBookmark,
    isClassBookmarked,
    publishedCount,
    completedCount,
  } = useLearning();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(
    initialCategory
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredClasses = useMemo(() => {
    return ALL_CLASSES.filter((cls) => {
      if (selectedCategory !== 'all' && cls.category !== selectedCategory) {
        return false;
      }

      if (statusFilter === 'all') return true;
      if (statusFilter === 'pending') return !cls.isPublished;
      if (!cls.isPublished) return false;

      const prog = getClassProgress(cls.id);
      return prog.status === statusFilter;
    });
  }, [selectedCategory, statusFilter, getClassProgress]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="clay-cream p-6 sm:p-7 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8C6D3F] tabular-nums">
          <span>মোট {toBengaliNumber(TOTAL_CURRICULUM_CLASSES)}টি ক্লাস</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="text-[#4E5B69]">
            প্রস্তুত {toBengaliNumber(publishedCount)}টি
          </span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="text-[#1F6040]">
            সম্পন্ন {toBengaliNumber(completedCount)}টি
          </span>
        </div>

        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1A232D]">
          সকল ক্লাস (ক্লাস ০১ — ক্লাস ২৭)
        </h1>
        <p className="text-sm text-[#4E5B69] max-w-2xl leading-relaxed">
          প্রতিটি ক্লাস আলাদা মডিউলে সংরক্ষিত। বিভাগ অনুযায়ী সাজানো নরম প্যাস্টেল কার্ডে
          ক্লিক করে বিস্তারিত পাঠ, কুইক রিভিশন এবং MCQ পরীক্ষায় প্রবেশ করুন।
        </p>
      </header>

      {/* Filter Controls */}
      <div className="space-y-3.5">
        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="বিভাগ অনুযায়ী ফিল্টার"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'clay-btn-dark'
                : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
            }`}
          >
            সকল বিভাগ ({toBengaliNumber(TOTAL_CURRICULUM_CLASSES)})
          </button>

          {CATEGORIES.map((cat) => {
            const count = ALL_CLASSES.filter((c) => c.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'clay-btn-dark'
                    : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
                }`}
              >
                {cat.nameBn} ({toBengaliNumber(count)})
              </button>
            );
          })}
        </div>

        {/* Status Segmented Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                { id: 'all', label: 'সব অবস্থা' },
                { id: 'pending', label: 'অপেক্ষমাণ' },
                { id: 'not-started', label: 'শুরু হয়নি' },
                { id: 'in-progress', label: 'চলমান' },
                { id: 'completed', label: 'সম্পন্ন' },
              ] as { id: StatusFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === opt.id
                    ? 'clay-tile-sky text-[#1A232D] font-semibold'
                    : 'text-[#697685] hover:text-[#1A232D] hover:bg-white/60'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium text-[#4E5B69] tabular-nums">
            প্রদর্শিত: {toBengaliNumber(filteredClasses.length)}টি ক্লাস
          </span>
        </div>
      </div>

      {/* 27 Class Cards Grid */}
      {filteredClasses.length === 0 ? (
        <div className="clay-white p-10 text-center space-y-3">
          <p className="text-sm sm:text-base font-medium text-[#1A232D]">
            নির্বাচিত বিভাগ বা অবস্থায় এখনো কোনো ক্লাস যুক্ত হয়নি।
          </p>
          <p className="text-xs sm:text-sm text-[#4E5B69] max-w-md mx-auto">
            প্রতিটি PDF যুক্ত হওয়ার পর ক্লাসটি তার প্রকৃত বিষয় অনুযায়ী সংশ্লিষ্ট
            বিভাগে অন্তর্ভুক্ত হবে।
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setStatusFilter('all');
            }}
            className="mt-2 clay-btn-dark px-5 py-2.5 text-xs font-semibold rounded-full cursor-pointer"
          >
            সকল ২৭টি ক্লাস দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
          {filteredClasses.map((cls) => {
            const progress = getClassProgress(cls.id);
            const bookmarked = isClassBookmarked(cls.id);
            const statusText = getStatusLabelBn(cls.isPublished, progress.status);
            const theme = getCategoryClayTheme(cls.category);

            const statusColor = !cls.isPublished
              ? 'text-[#697685]'
              : progress.status === 'completed'
                ? 'text-[#1F6040] font-semibold'
                : progress.status === 'in-progress'
                  ? 'text-[#8C4920] font-semibold'
                  : 'text-[#4E5B69]';

            return (
              <article
                key={cls.id}
                className={`${cls.isPublished ? theme.cardClass : 'clay-white opacity-85'} clay-interactive p-5 flex flex-col justify-between gap-5`}
              >
                <div className="space-y-3.5">
                  {/* Top Row: Sculpted Class Number Tile + Bookmark */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-11 h-11 rounded-2xl ${cls.isPublished ? theme.tileClass : 'clay-tile'} ${cls.isPublished ? theme.accentText : 'text-[#697685]'} font-editorial text-lg font-bold tabular-nums flex items-center justify-center shrink-0`}
                      >
                        {formatClassNumberBn(cls.number)}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-[#4E5B69] block truncate">
                          {getCategoryNameBn(cls.category)}
                        </span>
                        <span className="text-[11px] text-[#697685] tabular-nums block">
                          Class {formatClassNumberEn(cls.number)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleClassBookmark(cls.id)}
                      aria-label={
                        bookmarked ? 'বুকমার্ক সরান' : 'ক্লাস বুকমার্ক করুন'
                      }
                      className={`clay-pill w-8 h-8 rounded-full flex items-center justify-center cursor-pointer shrink-0 ${
                        bookmarked
                          ? 'text-[#B4536E]'
                          : 'text-[#7A8794] hover:text-[#1D5B49]'
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={bookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Class Title */}
                  <div className="space-y-1">
                    <h2
                      className={`font-editorial text-lg font-bold leading-snug ${
                        cls.isPublished ? 'text-[#1A232D]' : 'text-[#697685]'
                      }`}
                    >
                      {cls.isPublished && cls.title ? cls.title : 'Untitled'}
                    </h2>
                    <span className={`text-xs block ${statusColor}`}>
                      {statusText}
                    </span>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3.5 border-t border-[#1A232D]/[0.07] flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium text-[#4E5B69] tabular-nums">
                    {cls.isPublished
                      ? `${toBengaliNumber(cls.detailedStudy.length)}টি বিষয় · ${toBengaliNumber(cls.mcqs.length)}টি MCQ`
                      : 'PDF অপেক্ষমাণ'}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'class-detail',
                        classId: cls.id,
                        section: 'overview',
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer ${
                      cls.isPublished
                        ? 'clay-btn-dark'
                        : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
                    }`}
                  >
                    {cls.isPublished ? 'অধ্যয়ন করুন' : 'কাঠামো দেখুন'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
