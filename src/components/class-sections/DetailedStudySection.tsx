import { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Circle,
  Highlighter,
  Layers,
} from 'lucide-react';
import { ClassModule } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { formatClassNumberBn, toBengaliNumber } from '../../utils/formatters';
import { HadithReferenceCard, QuranReferenceCard } from '../QuranHadithBlock';

interface DetailedStudySectionProps {
  cls: ClassModule;
  initialExpandedTopicId?: string;
}

export function DetailedStudySection({
  cls,
  initialExpandedTopicId,
}: DetailedStudySectionProps) {
  const {
    getClassProgress,
    toggleTopicCompleted,
    toggleTopicBookmark,
    isTopicBookmarked,
    toggleHighlight,
    isHighlighted,
  } = useLearning();

  const progress = getClassProgress(cls.id);
  const [expandedIds, setExpandedIds] = useState<string[]>(() => {
    if (initialExpandedTopicId) return [initialExpandedTopicId];
    return cls.detailedStudy[0] ? [cls.detailedStudy[0].id] : [];
  });
  const [onlyHighlighted, setOnlyHighlighted] = useState(false);

  useEffect(() => {
    if (initialExpandedTopicId) {
      setExpandedIds((prev) =>
        prev.includes(initialExpandedTopicId)
          ? prev
          : [...prev, initialExpandedTopicId]
      );
    }
  }, [initialExpandedTopicId]);

  if (!cls.isPublished) {
    return (
      <div className="space-y-6">
        <div className="clay-cream p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#8C4920]">
            <Layers className="w-4 h-4 shrink-0" />
            <span>বিস্তারিত পাঠ · কনটেন্ট অপেক্ষমাণ</span>
          </div>
          <h2 className="font-editorial text-xl font-bold text-[#1A232D]">
            ক্লাস {formatClassNumberBn(cls.number)}-এর বিস্তারিত আলোচনার কাঠামো প্রস্তুত
          </h2>
          <p className="text-sm text-[#4E5B69] max-w-2xl leading-relaxed">
            PDF স্টাডি শিট যুক্ত হওয়ার পর প্রতিটি মূল পয়েন্ট এখানে আলাদা
            এক্সপ্যান্ডেবল অ্যাকর্ডিয়ন হিসেবে যুক্ত হবে। প্রতিটি বিষয়ের ভেতরে
            নিম্নোক্ত উপাদানগুলো সুবিন্যস্তভাবে প্রদর্শিত হবে:
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
              index: '০১',
              title: 'বিস্তারিত ব্যাখ্যা ও বিষয়ভিত্তিক অ্যাকর্ডিয়ন',
              desc: 'প্রতিটি আলোচ্য পয়েন্ট ক্লিক করে খোলা ও বন্ধ করা যাবে এবং পঠিত হিসেবে চিহ্নিত করা যাবে।',
            },
            {
              index: '০২',
              title: 'পবিত্র কুরআনের আয়াত ও হাদিস রেফারেন্স ব্লক',
              desc: 'আরবি মূল পাঠ (Amiri RTL Typography), সুস্পষ্ট বাংলা অনুবাদ এবং সূরা/কিতাবের রেফারেন্স আলাদা ব্লকে থাকবে।',
            },
            {
              index: '০৩',
              title: 'গুরুত্বপূর্ণ অংশ হাইলাইট ও বুকমার্ক সুবিধা',
              desc: 'পড়ার সময় প্রয়োজনীয় পয়েন্ট হাইলাইট ও সংরক্ষণ করা যাবে, যা পরবর্তী রিভিশনে দ্রুত খুঁজে পাওয়া যাবে।',
            },
          ].map((item) => (
            <div key={item.index} className="clay-white p-5 sm:p-6 flex items-start gap-4">
              <span className="text-xs font-bold text-[#543B94] tabular-nums mt-1">
                {item.index}
              </span>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-[15px] font-semibold text-[#1A232D]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4E5B69] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const toggleAccordion = (topicId: string) => {
    setExpandedIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  };

  const expandAll = () => setExpandedIds(cls.detailedStudy.map((t) => t.id));
  const collapseAll = () => setExpandedIds([]);

  const visibleTopics = onlyHighlighted
    ? cls.detailedStudy.filter((topic) => {
        if (isHighlighted(cls.id, `topic:${topic.id}`)) return true;
        return (topic.keyPoints ?? []).some((_, idx) =>
          isHighlighted(cls.id, `kp:${topic.id}:${idx}`)
        );
      })
    : cls.detailedStudy;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div className="text-xs sm:text-sm text-[#4E5B69] tabular-nums font-medium">
          মোট {toBengaliNumber(cls.detailedStudy.length)}টি আলোচ্য পয়েন্ট · পঠিত{' '}
          <span className="font-bold text-[#1D5B49]">
            {toBengaliNumber(progress.completedTopicIds.length)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyHighlighted((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
              onlyHighlighted
                ? 'clay-tile-yellow text-[#755A14]'
                : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            শুধু হাইলাইটকৃত
          </button>
          <button
            type="button"
            onClick={expandAll}
            className="clay-pill px-3.5 py-1.5 text-xs font-semibold text-[#4E5B69] hover:text-[#1A232D] rounded-full cursor-pointer whitespace-nowrap"
          >
            সব খুলুন
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="clay-pill px-3.5 py-1.5 text-xs font-semibold text-[#4E5B69] hover:text-[#1A232D] rounded-full cursor-pointer whitespace-nowrap"
          >
            সব বন্ধ করুন
          </button>
        </div>
      </div>

      {visibleTopics.length === 0 ? (
        <div className="clay-white p-8 text-center space-y-2">
          <p className="text-sm text-[#1A232D]">
            এই ক্লাসে এখনো কোনো অংশ হাইলাইট করা হয়নি।
          </p>
          <button
            type="button"
            onClick={() => setOnlyHighlighted(false)}
            className="text-xs font-semibold text-[#1D5B49] hover:underline cursor-pointer"
          >
            সকল আলোচ্য পয়েন্ট দেখুন
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleTopics.map((topic) => {
            const isOpen = expandedIds.includes(topic.id);
            const isCompleted = progress.completedTopicIds.includes(topic.id);
            const topicBookmarked = isTopicBookmarked(cls.id, topic.id);
            const topicHighlighted = isHighlighted(cls.id, `topic:${topic.id}`);

            return (
              <article
                key={topic.id}
                className={topicHighlighted ? 'clay-yellow' : 'clay-white'}
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleAccordion(topic.id)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl clay-tile text-xs text-[#543B94] font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                      {toBengaliNumber(String(topic.order).padStart(2, '0'))}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-editorial text-base sm:text-lg font-bold text-[#1A232D] leading-snug">
                        {topic.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#697685]">
                        <span className={isCompleted ? 'text-[#1F6040] font-semibold' : ''}>
                          {isCompleted ? 'পঠিত' : 'অপঠিত'}
                        </span>
                        {(topic.quranReferences?.length ?? 0) > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              আয়াত {toBengaliNumber(topic.quranReferences!.length)}
                            </span>
                          </>
                        )}
                        {(topic.hadithReferences?.length ?? 0) > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              হাদিস {toBengaliNumber(topic.hadithReferences!.length)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#697685] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#1D5B49]' : ''
                    }`}
                  />
                </button>

                {/* Accordion Body */}
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#1A232D]/[0.07] space-y-6">
                    {/* Topic Action Controls */}
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => toggleTopicCompleted(cls.id, topic.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                          isCompleted
                            ? 'clay-tile-mint text-[#1F6040]'
                            : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5" />
                        )}
                        {isCompleted ? 'পঠিত হিসেবে চিহ্নিত' : 'পঠিত চিহ্নিত করুন'}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleHighlight(cls.id, `topic:${topic.id}`)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                          topicHighlighted
                            ? 'clay-tile-yellow text-[#755A14]'
                            : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
                        }`}
                      >
                        <Highlighter className="w-3.5 h-3.5" />
                        {topicHighlighted ? 'হাইলাইট করা আছে' : 'হাইলাইট করুন'}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleTopicBookmark(cls.id, topic.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                          topicBookmarked
                            ? 'clay-tile-blush text-[#8E3D58]'
                            : 'clay-pill text-[#4E5B69] hover:text-[#1A232D]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {topicBookmarked ? 'বুকমার্ককৃত' : 'বুকমার্ক করুন'}
                      </button>
                    </div>

                    {/* Detailed Explanation Prose */}
                    <div className="space-y-4 max-w-3xl">
                      {topic.explanation.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[15px] sm:text-base text-[#2C3845] leading-[1.85]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    {/* Quran References */}
                    {topic.quranReferences && topic.quranReferences.length > 0 && (
                      <div className="space-y-3">
                        {topic.quranReferences.map((ayah) => (
                          <QuranReferenceCard key={ayah.id} item={ayah} />
                        ))}
                      </div>
                    )}

                    {/* Hadith References */}
                    {topic.hadithReferences && topic.hadithReferences.length > 0 && (
                      <div className="space-y-3">
                        {topic.hadithReferences.map((hadith) => (
                          <HadithReferenceCard key={hadith.id} item={hadith} />
                        ))}
                      </div>
                    )}

                    {/* Highlightable Key Points */}
                    {topic.keyPoints && topic.keyPoints.length > 0 && (
                      <div className="pt-4 border-t border-[#1A232D]/[0.07] space-y-2.5">
                        <p className="text-xs font-bold text-[#8C4920]">
                          উল্লেখযোগ্য পয়েন্ট (হাইলাইট করতে ক্লিক করুন)
                        </p>
                        <ul className="space-y-2">
                          {topic.keyPoints.map((kp, kpIdx) => {
                            const kpKey = `kp:${topic.id}:${kpIdx}`;
                            const marked = isHighlighted(cls.id, kpKey);
                            return (
                              <li key={kpKey}>
                                <button
                                  type="button"
                                  onClick={() => toggleHighlight(cls.id, kpKey)}
                                  className={`w-full text-left px-4 py-3 rounded-2xl text-sm leading-relaxed transition-all cursor-pointer flex items-start justify-between gap-3 ${
                                    marked
                                      ? 'clay-tile-yellow text-[#1A232D] font-medium'
                                      : 'clay-inset text-[#2C3845]'
                                  }`}
                                >
                                  <span>{kp}</span>
                                  <Highlighter
                                    className={`w-3.5 h-3.5 shrink-0 mt-1 ${
                                      marked ? 'text-[#8C6812]' : 'text-[#7D8A97]'
                                    }`}
                                  />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
