import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  Compass,
  FileSpreadsheet,
  HeartHandshake,
  NotebookPen,
  Play,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { AppRoute, CategoryId } from '../types/curriculum';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useLearning } from '../context/LearningContext';
import {
  ALL_CLASSES,
  TOTAL_CURRICULUM_CLASSES,
  getClassById,
  getClassesByCategory,
} from '../data/classes';
import { CATEGORIES, getCategoryNameBn } from '../data/categories';
import { getCategoryClayTheme } from '../utils/categoryTheme';
import {
  formatClassNumberBn,
  getStatusLabelBn,
  toBengaliNumber,
} from '../utils/formatters';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

function CategoryIcon({ id, className = 'w-4 h-4' }: { id: CategoryId; className?: string }) {
  switch (id) {
    case 'aqidah':
      return <Compass className={className} />;
    case 'ibadat':
      return <BookOpen className={className} />;
    case 'muamalat':
      return <HeartHandshake className={className} />;
    case 'muasharat':
      return <Sparkles className={className} />;
    case 'halal-haram':
      return <Scale className={className} />;
    case 'adab':
      return <ShieldCheck className={className} />;
  }
}

export function HomePage({ onNavigate }: HomePageProps) {
  const {
    state,
    publishedCount,
    completedCount,
    inProgressCount,
    overallProgressPercent,
    getClassProgress,
  } = useLearning();

  const recentPublishedClasses = useMemo(
    () =>
      state.recentlyStudiedIds
        .map((id) => getClassById(id))
        .filter((cls): cls is NonNullable<typeof cls> => Boolean(cls && cls.isPublished)),
    [state.recentlyStudiedIds]
  );

  const publishedClasses = useMemo(
    () => ALL_CLASSES.filter((c) => c.isPublished),
    []
  );

  const totalMcqs = useMemo(
    () => publishedClasses.reduce((sum, c) => sum + c.mcqs.length, 0),
    [publishedClasses]
  );

  const continueTarget =
    recentPublishedClasses[0] ??
    publishedClasses.find((c) => getClassProgress(c.id).status !== 'completed') ??
    publishedClasses[0] ??
    null;

  const nextUncompletedClass =
    publishedClasses.find((c) => getClassProgress(c.id).status !== 'completed') ??
    publishedClasses[0] ??
    null;

  const remainingClasses = Math.max(0, TOTAL_CURRICULUM_CLASSES - completedCount);

  // Schedule/daily list (first 6 classes starting from continueTarget or class 1)
  const scheduleClasses = useMemo(() => {
    const startIdx = continueTarget
      ? Math.max(
          0,
          publishedClasses.findIndex((c) => c.id === continueTarget.id)
        )
      : 0;
    const sliced = publishedClasses.slice(startIdx, startIdx + 6);
    if (sliced.length < 6) {
      return [
        ...sliced,
        ...publishedClasses.slice(0, Math.min(startIdx, 6 - sliced.length)),
      ];
    }
    return sliced;
  }, [publishedClasses, continueTarget]);

  // Real saved notes
  const savedNotes = useMemo(
    () =>
      Object.values(state.notes)
        .filter((n) => n.content.trim().length > 0)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.notes]
  );

  // Real unmastered mistakes
  const unmasteredMistakesCount = useMemo(
    () => Object.values(state.wrongAnswers).filter((w) => !w.mastered).length,
    [state.wrongAnswers]
  );

  // Real category bar stats (all real published/completed counts)
  const categoryBars = useMemo(() => {
    const raw = CATEGORIES.map((cat) => {
      const list = getClassesByCategory(cat.id);
      const published = list.filter((c) => c.isPublished).length;
      const done = list.filter(
        (c) => c.isPublished && getClassProgress(c.id).status === 'completed'
      ).length;
      const mcqCount = list.reduce((acc, c) => acc + c.mcqs.length, 0);
      return {
        cat,
        total: list.length,
        published,
        done,
        mcqCount,
      };
    });
    const maxTotal = Math.max(1, ...raw.map((r) => r.total));
    return raw.map((r) => ({
      ...r,
      heightPct: Math.max(22, Math.round((r.total / maxTotal) * 100)),
      donePct: r.total > 0 ? Math.round((r.done / r.total) * 100) : 0,
    }));
  }, [getClassProgress]);

  // Top highlighted / bookmarked 3 classes for the blush "Coming up" card
  const featuredTileClasses = useMemo(() => {
    const bookmarked = state.bookmarkedClassIds
      .map((id) => getClassById(id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    if (bookmarked.length >= 3) return bookmarked.slice(0, 3);
    const ids = new Set(bookmarked.map((b) => b.id));
    const fill = publishedClasses.filter((c) => !ids.has(c.id)).slice(0, 3 - bookmarked.length);
    return [...bookmarked, ...fill];
  }, [state.bookmarkedClassIds, publishedClasses]);

  // Smooth SVG sparkline path from real completed ratios across 6 categories
  const sparkline = useMemo(() => {
    const w = 280;
    const h = 68;
    const padX = 8;
    const padY = 12;
    const vals = categoryBars.map((b) => b.donePct);
    const hasProgress = vals.some((v) => v > 0);
    const plotVals = hasProgress
      ? vals
      : categoryBars.map((b) => Math.max(15, Math.round((b.published / Math.max(1, TOTAL_CURRICULUM_CLASSES)) * 180)));
    const maxV = Math.max(20, ...plotVals);
    const pts = plotVals.map((v, i) => ({
      x: padX + (i / Math.max(1, plotVals.length - 1)) * (w - padX * 2),
      y: h - padY - (v / maxV) * (h - padY * 2),
    }));
    const lineD = pts.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    }, '');
    const areaD = `${lineD} L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`;
    const last = pts[pts.length - 1];
    return { w, h, lineD, areaD, last };
  }, [categoryBars]);

  // SVG circular progress ring geometry
  const ringRadius = 28;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringProgress = Math.max(
    completedCount > 0 ? overallProgressPercent : 0,
    inProgressCount > 0 && completedCount === 0 ? 8 : 0
  );
  const ringOffset = ringCirc - (ringProgress / 100) * ringCirc;

  const openClass = (classId: string) =>
    onNavigate({ page: 'class-detail', classId, section: 'overview' });

  return (
    <div className="space-y-6 md:space-y-7">
      {/* Compact Centered Editorial Heading (matches reference hero energy without visual clutter) */}
      <section className="text-center pt-1 pb-2 md:pt-3 md:pb-3 space-y-2.5">
        <p className="text-xs font-semibold tracking-wider text-[#543B94]">
          <span className="font-latin-display tracking-[0.22em] uppercase">
            FORZE AIN
          </span>
          <span aria-hidden="true" className="mx-2 text-[#9AA6B2]">
            ·
          </span>
          <span>২৭টি ক্লাসের পূর্ণাঙ্গ ইসলামিক শিক্ষাক্রম</span>
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#1A232D] leading-[1.2] max-w-2xl mx-auto">
          আপনার দ্বীনি শিক্ষা,
          <span className="text-[#1D5B49]"> গুছিয়ে পড়ার সহজ মাধ্যম</span>
        </h1>
        <p className="text-sm sm:text-[15px] text-[#4E5B69] max-w-xl mx-auto leading-relaxed">
          বিস্তারিত পাঠ, কুইক রিভিশন শিট, ব্যক্তিগত নোট এবং ২৭০টি MCQ মূল্যায়ন—সবকিছু
          একটি শান্ত ও সাজানো ড্যাশবোর্ডে।
        </p>
      </section>

      {/* BENTO ROW 1: Left Cream Schedule List + Right Stacked Sky & Lavender Widgets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left: Cream Daily Study Schedule Card (mirrors "TODAY • TUE 4") */}
        <div className="lg:col-span-6 clay-cream p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold tracking-wide text-[#7A6A4E]">
                আজকের পাঠ্যক্রম · ধারাবাহিক সূচি
              </span>
              <span className="font-semibold text-[#8C6D3F] tabular-nums">
                {toBengaliNumber(publishedCount)}টি প্রস্তুত
              </span>
            </div>

            <div className="divide-y divide-[#1A232D]/[0.07]">
              {scheduleClasses.map((cls) => {
                const prog = getClassProgress(cls.id);
                const theme = getCategoryClayTheme(cls.category);
                const isDone = prog.status === 'completed';
                const isCurrent = continueTarget?.id === cls.id && !isDone;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => openClass(cls.id)}
                    className="w-full py-2.5 sm:py-3 flex items-center justify-between gap-3 text-left group cursor-pointer rounded-xl px-1.5 -mx-1.5 hover:bg-white/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-semibold text-[#7A6A4E] tabular-nums w-7 shrink-0">
                        {formatClassNumberBn(cls.number)}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-xl ${theme.tileClass} ${theme.accentText} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
                      >
                        <CategoryIcon id={cls.category ?? 'ibadat'} className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-medium text-[#1A232D] group-hover:text-[#1D5B49] truncate transition-colors">
                        {cls.title}
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap shrink-0 px-2.5 py-0.5 rounded-full ${
                        isDone
                          ? 'bg-[#D7EFE0] text-[#1F6040]'
                          : isCurrent
                            ? 'bg-[#F8DFCC] text-[#8C4920]'
                            : 'text-[#697685]'
                      }`}
                    >
                      {getStatusLabelBn(cls.isPublished, prog.status)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs border-t border-[#1A232D]/[0.07]">
            <span className="text-[#697685]">যে কোনো ক্লাসে ট্যাপ করে পড়া শুরু করুন</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'classes', category: 'all' })}
              className="inline-flex items-center gap-1 font-semibold text-[#1D5B49] hover:text-[#134235] cursor-pointer whitespace-nowrap"
            >
              সব ২৭টি ক্লাস
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Stacked Sky + Lavender Cards (mirrors "NEXT TRIP" + "WATCHING") */}
        <div className="lg:col-span-6 flex flex-col gap-5 lg:gap-6">
          {/* Top Right: Sky Blue Next Milestone Widget */}
          <button
            type="button"
            onClick={() =>
              nextUncompletedClass
                ? openClass(nextUncompletedClass.id)
                : onNavigate({ page: 'classes', category: 'all' })
            }
            className="clay-sky clay-interactive p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer flex-1"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl clay-tile-sky text-[#285686] flex items-center justify-center shrink-0">
                <BookOpen className="w-7 h-7" />
              </div>

              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-[#3F6B99]">
                  পরবর্তী অধ্যয়ন · যাত্রাপথ
                </p>
                <div className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-[#1A232D] tabular-nums">
                  <span>
                    {nextUncompletedClass
                      ? `ক্লাস ${formatClassNumberBn(nextUncompletedClass.number)}`
                      : 'ক্লাস ০১'}
                  </span>
                  <span aria-hidden="true" className="text-[#5B84B0] text-base font-normal">
                    ┈▸
                  </span>
                  <span>২৭</span>
                </div>
                <p className="text-xs text-[#43607E] truncate">
                  {nextUncompletedClass
                    ? `${nextUncompletedClass.title} · ${getCategoryNameBn(nextUncompletedClass.category)}`
                    : 'সকল ক্লাস দেখতে ট্যাপ করুন'}
                </p>
              </div>
            </div>

            {/* Tactile Recessed Counter Tile (mirrors "12 days") */}
            <div className="clay-inset rounded-2xl px-4 py-3 text-center shrink-0 min-w-[78px]">
              <span className="font-editorial text-3xl sm:text-4xl font-bold text-[#1A232D] tabular-nums leading-none block">
                {toBengaliNumber(remainingClasses)}
              </span>
              <span className="text-[11px] font-medium text-[#43607E] block mt-1">
                বাকি ক্লাস
              </span>
            </div>
          </button>

          {/* Bottom Right: Lavender Continue Reading Widget */}
          <button
            type="button"
            onClick={() =>
              continueTarget
                ? openClass(continueTarget.id)
                : onNavigate({ page: 'classes', category: 'all' })
            }
            className="clay-lavender clay-interactive p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer flex-1"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl clay-tile-lavender text-[#543B94] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-7 h-7" />
              </div>

              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-[#624B9C]">
                  {recentPublishedClasses.length > 0
                    ? 'সর্বশেষ পড়ছিলেন'
                    : 'পড়া শুরু করুন'}
                </p>
                <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#1A232D] leading-snug truncate">
                  {continueTarget?.title ?? 'ফরজে আইন শিক্ষাক্রম'}
                </h2>
                <p className="text-xs text-[#544A72] tabular-nums">
                  {continueTarget
                    ? `ক্লাস ${formatClassNumberBn(continueTarget.number)} · ${toBengaliNumber(continueTarget.detailedStudy.length)}টি বিষয় · ${toBengaliNumber(continueTarget.mcqs.length)}টি MCQ`
                    : '২৭টি ক্লাস প্রস্তুত রয়েছে'}
                </p>
              </div>
            </div>

            <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full clay-btn-purple flex items-center justify-center shrink-0">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </span>
          </button>
        </div>
      </section>

      {/* BENTO ROW 2: Mint Progress Sparkline + Peach Category 3D Bar Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left: Mint Progress Sparkline Widget (mirrors "WEIGHT") */}
        <button
          type="button"
          onClick={() => onNavigate({ page: 'classes', category: 'all' })}
          className="lg:col-span-5 clay-mint clay-interactive p-5 sm:p-6 text-left flex flex-col justify-between gap-4 cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-[11px] font-semibold tracking-wider text-[#2C6C47]">
              সামগ্রিক অগ্রগতি
            </p>
            <div className="flex items-end gap-3 flex-wrap">
              <span className="font-editorial text-4xl sm:text-[44px] font-bold text-[#1A232D] tabular-nums leading-none">
                {toBengaliNumber(overallProgressPercent)}%
              </span>
              <span className="text-xs font-medium text-[#2F6A48] leading-snug pb-1 tabular-nums">
                {toBengaliNumber(completedCount)}টি সম্পন্ন ·{' '}
                {toBengaliNumber(inProgressCount)}টি চলমান
              </span>
            </div>
          </div>

          <div className="clay-inset rounded-2xl p-3 pt-4">
            <svg
              viewBox={`0 0 ${sparkline.w} ${sparkline.h}`}
              className="w-full h-16 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mintCurveFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B875B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#3B875B" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={sparkline.areaD} fill="url(#mintCurveFill)" />
              <path
                d={sparkline.lineD}
                fill="none"
                stroke="#2B6B46"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle
                cx={sparkline.last.x}
                cy={sparkline.last.y}
                r="5.5"
                fill="#FFFFFF"
                stroke="#2B6B46"
                strokeWidth="3"
              />
            </svg>
          </div>
        </button>

        {/* Right: Peach 3D Vertical Bar Chart Widget (mirrors "SPENDING • NOVEMBER") */}
        <div className="lg:col-span-7 clay-peach p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3 sm:min-w-[190px]">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold tracking-wider text-[#9A5930]">
                বিভাগভিত্তিক শিক্ষাক্রম · ৬টি বিভাগ
              </p>
              <div className="font-editorial text-4xl sm:text-[42px] font-bold text-[#1A232D] tabular-nums leading-none">
                {toBengaliNumber(totalMcqs)}
              </div>
              <p className="text-xs text-[#704F39] tabular-nums">
                টি বহুনির্বাচনী প্রশ্ন · {toBengaliNumber(publishedCount)}টি ক্লাসে
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'revision', tab: 'quick-sheets' })}
              className="clay-pill rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#6F3E1E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#B56532]" />
              কুইক রিভিশন শিট
            </button>
          </div>

          {/* 6 Tactile 3D Clay Vertical Bars */}
          <div className="flex-1 flex flex-col gap-2">
            <div className="text-[11px] font-semibold text-[#9A5930] text-right tabular-nums">
              {toBengaliNumber(
                Math.round((publishedCount / TOTAL_CURRICULUM_CLASSES) * 100)
              )}
              % ক্লাস প্রস্তুত
            </div>
            <div className="grid grid-cols-6 gap-2.5 sm:gap-3 items-end h-[96px]">
              {categoryBars.map((bar, idx) => {
                const isHighlight = idx === 4 || bar.done > 0;
                return (
                  <button
                    key={bar.cat.id}
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'classes', category: bar.cat.id })
                    }
                    title={`${bar.cat.nameBn}: ${toBengaliNumber(bar.published)}টি ক্লাস`}
                    className="group flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer"
                  >
                    <div
                      className={`w-full max-w-[30px] rounded-xl transition-transform duration-200 group-hover:-translate-y-1 ${
                        isHighlight ? 'clay-bar-terracotta' : 'clay-bar-peach'
                      }`}
                      style={{ height: `${bar.heightPct}%` }}
                    />
                    <span className="text-[10px] font-medium text-[#704F39] truncate max-w-full">
                      {bar.cat.nameBn.split('-')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BENTO ROW 3: Yellow Notes + Peach Mistakes Queue + Lavender Progress Ring */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 items-stretch">
        {/* Left: Yellow Notes Widget (mirrors "NOTES") */}
        <button
          type="button"
          onClick={() => onNavigate({ page: 'revision', tab: 'notes' })}
          className="clay-yellow clay-interactive p-5 sm:p-6 text-left flex items-start gap-4 cursor-pointer"
        >
          <div className="w-13 h-13 rounded-2xl clay-tile-yellow text-[#8C6812] flex items-center justify-center shrink-0">
            <NotebookPen className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-wider text-[#8C6D1E]">
                ব্যক্তিগত নোটস
              </p>
              <span className="text-[11px] font-semibold text-[#8C6D1E] tabular-nums">
                {toBengaliNumber(savedNotes.length)}টি
              </span>
            </div>
            {savedNotes.length > 0 ? (
              <ul className="space-y-1 text-xs sm:text-[13px] text-[#3E351A] leading-snug">
                {savedNotes.slice(0, 3).map((note) => (
                  <li key={note.classId} className="truncate">
                    • {note.content}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs sm:text-[13px] text-[#5B4F2A] leading-relaxed">
                ক্লাসের গুরুত্বপূর্ণ বিষয় ও নিজের নোট সংরক্ষণ করতে এখানে ট্যাপ করুন।
              </p>
            )}
          </div>
        </button>

        {/* Center: Peach Mistakes / Review Queue Widget (mirrors "INBOX") */}
        <button
          type="button"
          onClick={() => onNavigate({ page: 'revision', tab: 'mistakes' })}
          className="clay-peach clay-interactive p-5 sm:p-6 text-left flex items-center gap-4 relative cursor-pointer"
        >
          {unmasteredMistakesCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 w-3 h-3 rounded-full bg-[#D95B38] shadow-[0_2px_6px_rgba(217,91,56,0.5)]"
            />
          )}
          <div className="w-13 h-13 rounded-2xl clay-tile-peach text-[#9A4F22] flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold tracking-wider text-[#9A5930]">
              ভুল উত্তর
            </p>
            <div className="font-editorial text-4xl font-bold text-[#1A232D] tabular-nums leading-none">
              {toBengaliNumber(unmasteredMistakesCount)}
            </div>
            <p className="text-xs text-[#704F39]">
              {unmasteredMistakesCount > 0
                ? 'পুনঃঅনুশীলনের অপেক্ষায়'
                : 'কোনো অমীমাংসিত ভুল নেই'}
            </p>
          </div>
        </button>

        {/* Right: Lavender Progress Ring Widget (mirrors "STEPS") */}
        <button
          type="button"
          onClick={() => onNavigate({ page: 'classes', category: 'all' })}
          className="clay-lavender clay-interactive p-5 sm:p-6 text-left flex items-center gap-4 cursor-pointer"
        >
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 72 72" className="w-16 h-16 -rotate-90" aria-hidden="true">
              <circle
                cx="36"
                cy="36"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.72)"
                strokeWidth="9"
              />
              <circle
                cx="36"
                cy="36"
                r={ringRadius}
                fill="none"
                stroke="#765AC4"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
            </svg>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold tracking-wider text-[#624B9C]">
              অধ্যায় সম্পন্ন
            </p>
            <div className="font-editorial text-3xl sm:text-4xl font-bold text-[#1A232D] tabular-nums leading-none">
              {toBengaliNumber(completedCount)}
              <span className="text-base font-sans font-medium text-[#6B5F88] ml-1">
                / ২৭
              </span>
            </div>
            <p className="text-xs text-[#544A72] tabular-nums">
              {toBengaliNumber(state.examAttempts.length)}টি পরীক্ষা সম্পন্ন
            </p>
          </div>
        </button>
      </section>

      {/* BENTO ROW 4: Sky Blue 6-Category Quick Chips + Blush Bookmark Calendar Tiles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left: Sky Blue Category Grid (mirrors "RUNNING LOW") */}
        <div className="lg:col-span-6 clay-sky p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold tracking-wider text-[#3B6896]">
              ছয়টি মূল বিভাগ
            </p>
            <span className="text-xs text-[#4B6E91]">বিষয়ভিত্তিক শ্রেণিবিন্যাস</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CATEGORIES.map((cat) => {
              const count = getClassesByCategory(cat.id).filter(
                (c) => c.isPublished
              ).length;
              const theme = getCategoryClayTheme(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'classes', category: cat.id })
                  }
                  className="clay-pill rounded-full px-3 py-2 flex items-center gap-2 text-left cursor-pointer min-w-0"
                >
                  <span
                    className={`w-6 h-6 rounded-full ${theme.tileClass} ${theme.accentText} flex items-center justify-center shrink-0`}
                  >
                    <CategoryIcon id={cat.id} className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-semibold text-[#1A232D] truncate">
                    {cat.nameBn}
                  </span>
                  <span className="text-[10px] text-[#697685] tabular-nums ml-auto shrink-0">
                    {toBengaliNumber(count)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Blush Calendar-Style Featured / Bookmarked Classes (mirrors "COMING UP") */}
        <div className="lg:col-span-6 clay-blush p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold tracking-wider text-[#8E3D58]">
              {state.bookmarkedClassIds.length > 0
                ? 'বুকমার্ক করা ক্লাস'
                : 'গুরুত্বপূর্ণ ক্লাসসমূহ'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'revision', tab: 'bookmarks' })}
              className="text-xs font-semibold text-[#8E3D58] hover:underline cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {featuredTileClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => openClass(cls.id)}
                className="clay-pill rounded-2xl p-3 sm:p-3.5 text-center space-y-1 cursor-pointer flex flex-col items-center justify-center min-w-0"
              >
                <span className="text-[10px] font-semibold text-[#B4536E] inline-flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-current" />
                  ক্লাস
                </span>
                <span className="font-editorial text-2xl sm:text-3xl font-bold text-[#1A232D] tabular-nums leading-none">
                  {formatClassNumberBn(cls.number)}
                </span>
                <span className="text-[11px] font-medium text-[#524651] truncate w-full">
                  {cls.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* BENTO ROW 5: Bottom Mint Quick Utility Strip (mirrors bottom sync bar) */}
      <section className="clay-mint p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2 shrink-0">
            <span className="w-8 h-8 rounded-full clay-tile-sky text-[#285686] flex items-center justify-center border-2 border-white">
              <Check className="w-4 h-4" />
            </span>
            <span className="w-8 h-8 rounded-full clay-tile-lavender text-[#543B94] flex items-center justify-center border-2 border-white">
              <BookOpen className="w-4 h-4" />
            </span>
            <span className="w-8 h-8 rounded-full clay-tile-peach text-[#8C4920] flex items-center justify-center border-2 border-white">
              <Bell className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#215538]">
            অফলাইনে পড়া, রিমাইন্ডার ও দ্রুত খোঁজার সব সুবিধা একসাথে
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'search' })}
            className="clay-pill rounded-full px-3.5 py-2 text-xs font-semibold text-[#1A232D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 text-[#1D5B49]" />
            অনুসন্ধান
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'revision', tab: 'reminders' })}
            className="clay-pill rounded-full px-3.5 py-2 text-xs font-semibold text-[#1A232D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5 text-[#8C4920]" />
            রিমাইন্ডার
          </button>
          <PWAInstallButton variant="banner" />
        </div>
      </section>
    </div>
  );
}
