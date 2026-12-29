import { ArrowRight, BookOpenCheck, CheckCircle2, FileText } from 'lucide-react';
import { ClassModule, ClassSectionTab } from '../../types/curriculum';
import { formatClassNumberBn, toBengaliNumber } from '../../utils/formatters';

interface OverviewSectionProps {
  cls: ClassModule;
  completedTopicIds: string[];
  onJumpToSection: (section: ClassSectionTab, topicId?: string) => void;
}

export function OverviewSection({
  cls,
  completedTopicIds,
  onJumpToSection,
}: OverviewSectionProps) {
  if (!cls.isPublished) {
    return (
      <div className="space-y-6">
        <div className="clay-cream p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#8C4920]">
            <FileText className="w-4 h-4 shrink-0" />
            <span>ক্লাস পরিচিতি · কনটেন্ট অপেক্ষমাণ</span>
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#1A232D]">
            ক্লাস {formatClassNumberBn(cls.number)} — PDF স্টাডি শিট এখনো যুক্ত করা হয়নি
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4E5B69] max-w-2xl leading-relaxed">
            সংশ্লিষ্ট PDF স্টাডি শিট যুক্ত করা হলে এই অংশে ক্লাসের পূর্ণ শিরোনাম,
            সংক্ষিপ্ত পরিচিতি, শিখনফল এবং মূল আলোচনার পয়েন্টসমূহ স্বয়ংক্রিয়ভাবে
            প্রদর্শিত হবে।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="clay-mint p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#1F6040]">
              শিখনফল (Learning Objectives)
            </h3>
            <p className="text-sm text-[#2F6A48] leading-relaxed">
              এই ক্লাস শেষে শিক্ষার্থী কোন কোন মৌলিক বিধান ও নীতিমালা আয়ত্ত
              করবে—তা এখানে ক্রমানুসারে তালিকাভুক্ত থাকবে।
            </p>
          </div>

          <div className="clay-sky p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#285686]">
              মূল আলোচনার পয়েন্টসমূহ
            </h3>
            <p className="text-sm text-[#3F5973] leading-relaxed">
              অধ্যায়ের প্রতিটি প্রধান আলোচ্য বিষয় এখানে সূচিপত্র আকারে থাকবে এবং
              ক্লিক করলে সরাসরি বিস্তারিত পাঠে যাওয়া যাবে।
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <section className="clay-cream p-6 sm:p-8 space-y-3.5">
        <p className="text-xs font-semibold text-[#8C6D3F]">সংক্ষিপ্ত পরিচিতি</p>
        <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#1A232D]">
          {cls.title}
        </h2>
        <p className="text-sm sm:text-[16px] text-[#2C3845] leading-[1.85] max-w-3xl">
          {cls.overview.introduction}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Learning Objectives */}
        <section className="lg:col-span-5 clay-mint p-6 space-y-4">
          <div className="border-b border-[#1F6040]/[0.12] pb-3">
            <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
              শিখনফল
            </h3>
            <p className="text-xs text-[#2F6A48] mt-0.5">
              এই ক্লাস অধ্যয়ন শেষে অর্জিত ধারণা
            </p>
          </div>

          <ul className="space-y-3">
            {cls.overview.learningObjectives.map((objective, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm sm:text-[15px] text-[#1F2D25] leading-relaxed"
              >
                <span className="w-6 h-6 rounded-full clay-tile text-[11px] text-[#1F6040] font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                  {toBengaliNumber(idx + 1)}
                </span>
                <span>{objective}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Main Discussion Points */}
        <section className="lg:col-span-7 clay-sky p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-end justify-between border-b border-[#285686]/[0.12] pb-3 gap-3">
              <div>
                <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
                  মূল আলোচনার পয়েন্টসমূহ
                </h3>
                <p className="text-xs text-[#3F5973] mt-0.5 tabular-nums">
                  মোট {toBengaliNumber(cls.detailedStudy.length || cls.overview.mainPoints.length)}টি আলোচ্য বিষয়
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToSection('detailed-study')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#285686] hover:underline cursor-pointer whitespace-nowrap"
              >
                বিস্তারিত পাঠ
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {(cls.detailedStudy.length > 0
                ? cls.detailedStudy.map((t) => ({ id: t.id, title: t.title }))
                : cls.overview.mainPoints.map((title, i) => ({
                    id: `pt-${i}`,
                    title,
                  }))
              ).map((point, idx) => {
                const isDone = completedTopicIds.includes(point.id);
                return (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => onJumpToSection('detailed-study', point.id)}
                    className="w-full clay-pill rounded-2xl px-4 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="text-xs font-bold text-[#285686] tabular-nums mt-0.5 shrink-0">
                        {toBengaliNumber(String(idx + 1).padStart(2, '0'))}
                      </span>
                      <span className="text-sm sm:text-[15px] font-medium text-[#1A232D] group-hover:text-[#1D5B49] transition-colors leading-snug">
                        {point.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isDone && (
                        <CheckCircle2
                          className="w-4 h-4 text-[#1F6040]"
                          aria-label="পঠিত"
                        />
                      )}
                      <ArrowRight className="w-4 h-4 text-[#697685] group-hover:text-[#1D5B49] transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => onJumpToSection('detailed-study')}
              className="clay-btn-dark inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full cursor-pointer"
            >
              <BookOpenCheck className="w-4 h-4" />
              বিস্তারিত পাঠে প্রবেশ করুন
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('quick-revision')}
              className="clay-pill px-4 py-2.5 text-sm font-semibold rounded-full text-[#1A232D] cursor-pointer"
            >
              কুইক রিভিশন শিট দেখুন
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
