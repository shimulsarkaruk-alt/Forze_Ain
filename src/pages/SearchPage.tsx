import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AppRoute, ClassSectionTab } from '../types/curriculum';
import { ALL_CLASSES } from '../data/classes';
import { getCategoryNameBn } from '../data/categories';
import { useLearning } from '../context/LearningContext';
import {
  formatClassNumberBn,
  formatClassNumberEn,
  toBengaliNumber,
} from '../utils/formatters';

interface SearchPageProps {
  initialQuery?: string;
  onNavigate: (route: AppRoute) => void;
}

type ResultKind = 'class' | 'study' | 'quick-revision' | 'note';

interface SearchHit {
  id: string;
  kind: ResultKind;
  classId: string;
  classNumber: number;
  classTitle: string;
  section: ClassSectionTab;
  heading: string;
  snippet: string;
  meta: string;
}

const KIND_LABELS: Record<ResultKind | 'all', string> = {
  all: 'সব ফলাফল',
  class: 'ক্লাস',
  study: 'পাঠ ও রেফারেন্স',
  'quick-revision': 'কুইক রিভিশন',
  note: 'ব্যক্তিগত নোট',
};

export function SearchPage({
  initialQuery = '',
  onNavigate,
}: SearchPageProps) {
  const { state, publishedCount } = useLearning();
  const [query, setQuery] = useState(initialQuery);
  const [kindFilter, setKindFilter] = useState<ResultKind | 'all'>('all');

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const hits: SearchHit[] = [];

    for (const cls of ALL_CLASSES) {
      const classNumBn = formatClassNumberBn(cls.number);
      const classNumEn = formatClassNumberEn(cls.number);
      const categoryName = getCategoryNameBn(cls.category);
      const displayTitle = cls.isPublished && cls.title ? cls.title : 'Untitled';

      // Match class title, number, category, overview
      const classHaystack = [
        `ক্লাস ${classNumBn}`,
        `class ${classNumEn}`,
        displayTitle,
        cls.subtitle ?? '',
        categoryName,
        cls.overview.introduction,
      ]
        .join(' ')
        .toLowerCase();

      if (classHaystack.includes(q)) {
        hits.push({
          id: `cls:${cls.id}`,
          kind: 'class',
          classId: cls.id,
          classNumber: cls.number,
          classTitle: displayTitle,
          section: 'overview',
          heading: `ক্লাস ${classNumBn} — ${displayTitle}`,
          snippet: cls.isPublished
            ? cls.overview.introduction || 'ক্লাস পরিচিতি দেখুন'
            : 'PDF স্টাডি শিট অপেক্ষমাণ',
          meta: categoryName,
        });
      }

      if (cls.isPublished) {
        // Match Detailed Study topics, Ayat, Hadith
        for (const topic of cls.detailedStudy) {
          const textBlob = [
            topic.title,
            ...topic.explanation,
            ...(topic.keyPoints ?? []),
            ...(topic.quranReferences ?? []).map(
              (r) => `${r.surah} ${r.translation} ${r.arabic}`
            ),
            ...(topic.hadithReferences ?? []).map(
              (h) => `${h.source} ${h.translation} ${h.arabic ?? ''}`
            ),
          ]
            .join(' ')
            .toLowerCase();

          if (textBlob.includes(q)) {
            hits.push({
              id: `study:${cls.id}:${topic.id}`,
              kind: 'study',
              classId: cls.id,
              classNumber: cls.number,
              classTitle: displayTitle,
              section: 'detailed-study',
              heading: topic.title,
              snippet: topic.explanation[0] ?? '',
              meta: `ক্লাস ${classNumBn} · বিস্তারিত পাঠ`,
            });
          }
        }

        // Match Quick Revision & Must Remember
        const qrMatch =
          cls.quickRevision.mustRemember.find((m) =>
            m.toLowerCase().includes(q)
          ) ??
          cls.quickRevision.examImportantFacts.find((f) =>
            f.toLowerCase().includes(q)
          ) ??
          cls.quickRevision.summaryTable.find(
            (r) =>
              r.topic.toLowerCase().includes(q) ||
              r.rulingOrKeyPoint.toLowerCase().includes(q)
          )?.rulingOrKeyPoint;

        if (qrMatch) {
          hits.push({
            id: `qr:${cls.id}`,
            kind: 'quick-revision',
            classId: cls.id,
            classNumber: cls.number,
            classTitle: displayTitle,
            section: 'quick-revision',
            heading: `${displayTitle} — কুইক রিভিশন`,
            snippet: qrMatch,
            meta: `ক্লাস ${classNumBn} · কুইক রিভিশন`,
          });
        }
      }

      // Match Personal Notes
      const note = state.notes[cls.id];
      if (note && note.content.toLowerCase().includes(q)) {
        hits.push({
          id: `note:${cls.id}`,
          kind: 'note',
          classId: cls.id,
          classNumber: cls.number,
          classTitle: displayTitle,
          section: 'revision',
          heading: `ব্যক্তিগত নোট — ক্লাস ${classNumBn}`,
          snippet: note.content,
          meta: 'ব্যক্তিগত নোট',
        });
      }
    }

    return hits;
  }, [query, state.notes]);

  const filteredResults = useMemo(
    () =>
      kindFilter === 'all'
        ? results
        : results.filter((r) => r.kind === kindFilter),
    [results, kindFilter]
  );

  return (
    <div className="space-y-6">
      <header className="clay-sky p-6 sm:p-7 space-y-2">
        <p className="text-xs font-semibold text-[#285686]">সকল অধ্যায়ে অনুসন্ধান</p>
        <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1A232D]">
          অনুসন্ধান
        </h1>
        <p className="text-sm text-[#3F5973] max-w-2xl leading-relaxed">
          সকল ২৭টি ক্লাসের শিরোনাম, বিস্তারিত আলোচনা, কুরআন ও হাদিস রেফারেন্স,
          কুইক রিভিশন এবং আপনার ব্যক্তিগত নোটের মধ্যে দ্রুত খুঁজুন।
        </p>
      </header>

      {/* Search Input */}
      <div className="space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#4E5B69] absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ক্লাস নম্বর (যেমন: ০১), বিষয়, বিধান, রেফারেন্স বা নোট লিখে খুঁজুন..."
            aria-label="সকল ক্লাসে অনুসন্ধান করুন"
            className="w-full clay-white rounded-full pl-12 pr-12 py-3.5 text-sm sm:text-base text-[#1A232D] placeholder:text-[#7D8A97]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="অনুসন্ধান মুছুন"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 clay-pill p-1.5 rounded-full text-[#4E5B69] hover:text-[#1A232D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Result Type Filter */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(
            ['all', 'class', 'study', 'quick-revision', 'note'] as (
              | ResultKind
              | 'all'
            )[]
          ).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setKindFilter(kind)}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                kindFilter === kind
                  ? 'clay-tile-sky text-[#1A232D] font-semibold'
                  : 'text-[#697685] hover:text-[#1A232D] hover:bg-white/60'
              }`}
            >
              {KIND_LABELS[kind]}
            </button>
          ))}
        </div>
      </div>

      {/* Results Area */}
      {!query.trim() ? (
        <div className="clay-white p-8 space-y-2">
          <p className="text-sm font-medium text-[#1A232D]">
            অনুসন্ধান শুরু করতে উপরের ঘরে যেকোনো শব্দ বা ক্লাস নম্বর লিখুন।
          </p>
          <p className="text-xs text-[#4E5B69] tabular-nums">
            বর্তমানে {toBengaliNumber(publishedCount)}টি প্রস্তুত ক্লাস এবং আপনার
            সংরক্ষিত ব্যক্তিগত নোট অনুসন্ধানের আওতায় রয়েছে।
          </p>
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="clay-white p-8 text-sm text-[#4E5B69]">
          “{query}” এর সাথে মিলে এমন কোনো ফলাফল পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#4E5B69] tabular-nums">
            মোট {toBengaliNumber(filteredResults.length)}টি ফলাফল পাওয়া গেছে
          </p>
          <div className="space-y-3">
            {filteredResults.map((hit) => (
              <button
                key={hit.id}
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'class-detail',
                    classId: hit.classId,
                    section: hit.section,
                  })
                }
                className="w-full clay-white clay-interactive text-left p-5 flex items-start justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-1.5 min-w-0">
                  <span className="text-xs font-semibold text-[#543B94] block">
                    {hit.meta}
                  </span>
                  <h2 className="font-editorial text-base font-bold text-[#1A232D] group-hover:text-[#1D5B49] transition-colors">
                    {hit.heading}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4E5B69] line-clamp-2 leading-relaxed">
                    {hit.snippet}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#7D8A97] group-hover:text-[#1D5B49] shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
