import { CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { ClassModule, RulingLegalityStatus } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import {
  formatClassNumberBn,
  formatDateTimeBn,
  toBengaliNumber,
} from '../../utils/formatters';

interface QuickRevisionSectionProps {
  cls: ClassModule;
}

function getLegalityStyle(status: RulingLegalityStatus): string {
  switch (status) {
    case 'জায়েজ':
      return 'text-emerald-700';
    case 'নাজায়েজ':
      return 'text-rose-700';
    case 'শর্তসাপেক্ষ':
      return 'text-[#8C6523]';
  }
}

export function QuickRevisionSection({ cls }: QuickRevisionSectionProps) {
  const { getClassProgress, markQuickRevisionReviewed } = useLearning();
  const progress = getClassProgress(cls.id);
  const qr = cls.quickRevision;

  if (!cls.isPublished) {
    const blueprintSections = [
      {
        num: '০১',
        title: 'অধ্যায়ের মূল বিষয়ের সারসংক্ষেপ টেবিল',
        desc: 'পুরো ক্লাসের আলোচ্য বিষয়, মূল বিধান ও সূত্র একনজরে রেসপন্সিভ টেবিল আকারে থাকবে।',
      },
      {
        num: '০২',
        title: 'গুরুত্বপূর্ণ বিধান ও মূলনীতি',
        desc: 'অধ্যায়ের মৌলিক শরয়ী মূলনীতি ও প্রয়োগবিধি সংক্ষিপ্ত পয়েন্টে সাজানো থাকবে।',
      },
      {
        num: '০৩',
        title: 'জায়েজ, নাজায়েজ ও শর্তসাপেক্ষ তুলনামূলক টেবিল',
        desc: 'যেসব অধ্যায়ে প্রযোজ্য, সেখানে বৈধ, অবৈধ ও শর্তসাপেক্ষ বিষয়ের স্পষ্ট তুলনামূলক ছক থাকবে।',
      },
      {
        num: '০৪',
        title: 'গুরুত্বপূর্ণ সংখ্যা, তথ্য ও রেফারেন্স',
        desc: 'নির্দিষ্ট সংখ্যা, সীমা, সময় ও প্রামাণ্য সূত্র আলাদাভাবে উল্লেখ থাকবে।',
      },
      {
        num: '০৫',
        title: 'সম্পর্কিত কিন্তু আলাদা বিধানের পার্থক্য',
        desc: 'কাছাকাছি দুটি পরিভাষা বা বিধানের মধ্যকার সূক্ষ্ম পার্থক্য তুলনামূলক টেবিলে থাকবে।',
      },
      {
        num: '০৬',
        title: 'পরীক্ষায় গুরুত্বপূর্ণ তথ্য',
        desc: 'অধ্যায় মূল্যায়ন ও পরীক্ষার জন্য বিশেষভাবে স্মরণীয় তথ্যসমূহ সংকলিত থাকবে।',
      },
      {
        num: '০৭',
        title: 'অবশ্যই মনে রাখুন (MUST REMEMBER)',
        desc: '২–৩ মিনিটে পুরো ক্লাস ঝালাই করার জন্য সবচেয়ে গুরুত্বপূর্ণ ৫–১০টি মূল পয়েন্ট থাকবে।',
      },
    ];

    return (
      <div className="space-y-6">
        <div className="clay-cream p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#8C4920]">
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>কুইক রিভিশন শিট · ২–৩ মিনিটে দ্রুত পুনরালোচনার কাঠামো</span>
          </div>
          <h2 className="font-editorial text-xl font-bold text-[#1A232D]">
            ক্লাস {formatClassNumberBn(cls.number)} — কুইক রিভিশন টেমপ্লেট (৭টি বিভাগ)
          </h2>
          <p className="text-sm text-[#4E5B69] max-w-2xl leading-relaxed">
            এই ক্লাসের PDF স্টাডি শিট যুক্ত হলে নিচের ৭টি নির্ধারিত অংশে
            তথ্যবহুল ও মোবাইল-রেসপন্সিভ রিভিশন শিট প্রদর্শিত হবে।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blueprintSections.map((sec) => (
            <div
              key={sec.num}
              className={`p-5 space-y-2 ${
                sec.num === '০৭' ? 'md:col-span-2 clay-yellow' : 'clay-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-[#8C4920] tabular-nums font-bold">
                  {sec.num}.
                </span>
                <h3 className="text-sm sm:text-[15px] font-semibold text-[#1A232D]">
                  {sec.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#4E5B69] leading-relaxed">
                {sec.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="clay-cream p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#8C4920]">কুইক রিভিশন শিট · ২–৩ মিনিট পাঠ্য</p>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#1A232D]">
            {cls.title} — একনজরে সারসংক্ষেপ
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {progress.quickRevisionReviewedAt && (
            <span className="text-xs text-[#697685] tabular-nums">
              সর্বশেষ রিভিশন: {formatDateTimeBn(progress.quickRevisionReviewedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={() => markQuickRevisionReviewed(cls.id)}
            className="clay-btn-dark inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            রিভিশন সম্পন্ন চিহ্নিত করুন
          </button>
        </div>
      </div>

      {/* 1. Summary Table */}
      {qr.summaryTable.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
            ১. অধ্যায়ের মূল বিষয়ের সারসংক্ষেপ
          </h3>
          <div className="clay-white overflow-hidden">
            {/* Mobile stacked layout — zero horizontal scroll */}
            <div className="md:hidden divide-y divide-[#1A232D]/[0.07]">
              {qr.summaryTable.map((row, idx) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="text-sm font-bold text-[#1A232D] break-words">
                    {row.topic}
                  </div>
                  <p className="text-sm text-[#2C3845] leading-relaxed break-words">
                    {row.rulingOrKeyPoint}
                  </p>
                  {row.reference && (
                    <p className="text-xs text-[#4E5B69] break-words">
                      <span className="font-semibold text-[#8C4920]">সূত্র:</span> {row.reference}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop full-width wrapping table */}
            <table className="hidden md:table w-full table-fixed text-left text-sm">
              <thead>
                <tr className="bg-white/60 border-b border-[#1A232D]/[0.08] text-xs text-[#8C4920]">
                  <th className="py-3.5 px-4 font-bold w-[26%]">বিষয়</th>
                  <th className="py-3.5 px-4 font-bold w-[50%]">মূল বক্তব্য / বিধান</th>
                  <th className="py-3.5 px-4 font-bold w-[24%]">সূত্র / রেফারেন্স</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A232D]/[0.06]">
                {qr.summaryTable.map((row, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="py-3.5 px-4 font-semibold text-[#1A232D] break-words">
                      {row.topic}
                    </td>
                    <td className="py-3.5 px-4 text-[#2C3845] leading-relaxed break-words">
                      {row.rulingOrKeyPoint}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4E5B69] leading-relaxed break-words">
                      {row.reference ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. Key Rulings & Principles */}
      {qr.keyPrinciples.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
            ২. গুরুত্বপূর্ণ বিধান ও মূলনীতি
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {qr.keyPrinciples.map((item, idx) => (
              <div
                key={idx}
                className="clay-sky p-5 space-y-1.5"
              >
                <h4 className="text-sm font-bold text-[#285686]">
                  {toBengaliNumber(idx + 1)}. {item.title}
                </h4>
                <p className="text-sm text-[#2C3845] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Comparative Table (Permissible / Impermissible / Conditional) */}
      {qr.comparativeTable && qr.comparativeTable.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
            ৩. জায়েজ, নাজায়েজ ও শর্তসাপেক্ষ তুলনামূলক টেবিল
          </h3>
          <div className="clay-white overflow-hidden">
            {/* Mobile stacked layout — zero horizontal scroll */}
            <div className="md:hidden divide-y divide-[#1A232D]/[0.07]">
              {qr.comparativeTable.map((row, idx) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-bold text-[#1A232D] break-words">
                      {row.item}
                    </span>
                    <span
                      className={`text-xs font-bold shrink-0 ${getLegalityStyle(
                        row.status
                      )}`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#2C3845] leading-relaxed break-words">
                    {row.conditionOrNote}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop full-width wrapping table */}
            <table className="hidden md:table w-full table-fixed text-left text-sm">
              <thead>
                <tr className="bg-white/60 border-b border-[#1A232D]/[0.08] text-xs text-[#8C4920]">
                  <th className="py-3.5 px-4 font-bold w-[32%]">বিষয় / আমল</th>
                  <th className="py-3.5 px-4 font-bold w-[16%]">বিধান</th>
                  <th className="py-3.5 px-4 font-bold w-[52%]">শর্ত বা প্রাসঙ্গিক নোট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A232D]/[0.06]">
                {qr.comparativeTable.map((row, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="py-3.5 px-4 font-semibold text-[#1A232D] break-words">
                      {row.item}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-bold break-words ${getLegalityStyle(
                        row.status
                      )}`}
                    >
                      {row.status}
                    </td>
                    <td className="py-3.5 px-4 text-[#2C3845] leading-relaxed break-words">
                      {row.conditionOrNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 4. Key Numbers, Facts & References */}
      {qr.keyNumbersAndFacts.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
            ৪. গুরুত্বপূর্ণ সংখ্যা, তথ্য ও রেফারেন্স
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {qr.keyNumbersAndFacts.map((fact, idx) => (
              <div
                key={idx}
                className="clay-lavender p-5 space-y-1.5"
              >
                <span className="text-xs font-medium text-[#543B94] block">{fact.label}</span>
                <span className="font-editorial text-xl font-bold text-[#1A232D] block tabular-nums">
                  {fact.value}
                </span>
                {fact.context && (
                  <p className="text-xs text-[#4D4468] leading-relaxed">
                    {fact.context}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Distinctions Between Related Rulings */}
      {qr.relatedDistinctions.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
            ৫. সম্পর্কিত কিন্তু আলাদা বিধানের পার্থক্য
          </h3>
          <div className="clay-white overflow-hidden">
            {/* Mobile stacked layout — zero horizontal scroll */}
            <div className="md:hidden divide-y divide-[#1A232D]/[0.07]">
              {qr.relatedDistinctions.map((dist, idx) => (
                <div key={idx} className="p-4 space-y-2.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-[#8C4920] block">প্রথম বিষয়</span>
                      <span className="text-sm font-bold text-[#1A232D] break-words block">
                        {dist.conceptA}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-[#8C4920] block">দ্বিতীয় বিষয়</span>
                      <span className="text-sm font-bold text-[#1A232D] break-words block">
                        {dist.conceptB}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-0.5 pt-1 border-t border-[#1A232D]/[0.07]">
                    <span className="text-[11px] text-[#697685] block">মূল পার্থক্য</span>
                    <p className="text-sm text-[#2C3845] leading-relaxed break-words">
                      {dist.difference}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop full-width wrapping table */}
            <table className="hidden md:table w-full table-fixed text-left text-sm">
              <thead>
                <tr className="bg-white/60 border-b border-[#1A232D]/[0.08] text-xs text-[#8C4920]">
                  <th className="py-3.5 px-4 font-bold w-[24%]">প্রথম বিষয়</th>
                  <th className="py-3.5 px-4 font-bold w-[24%]">দ্বিতীয় বিষয়</th>
                  <th className="py-3.5 px-4 font-bold w-[52%]">মূল পার্থক্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A232D]/[0.06]">
                {qr.relatedDistinctions.map((dist, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="py-3.5 px-4 font-semibold text-[#1A232D] break-words">
                      {dist.conceptA}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#1A232D] break-words">
                      {dist.conceptB}
                    </td>
                    <td className="py-3.5 px-4 text-[#2C3845] leading-relaxed break-words">
                      {dist.difference}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 6. Exam Important Facts */}
      {qr.examImportantFacts.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-editorial text-lg font-bold text-[#1A232D]">
            ৬. পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্য
          </h3>
          <ul className="clay-peach divide-y divide-[#8C4920]/[0.1] overflow-hidden">
            {qr.examImportantFacts.map((fact, idx) => (
              <li
                key={idx}
                className="px-5 py-3.5 text-sm sm:text-[15px] text-[#3B2A1E] leading-relaxed flex items-start gap-3"
              >
                <span className="text-xs font-bold text-[#8C4920] tabular-nums mt-1 shrink-0">
                  {toBengaliNumber(idx + 1)}.
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 7. MUST REMEMBER (5-10 core takeaways) */}
      {qr.mustRemember.length > 0 && (
        <section className="clay-yellow p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#8C6D1E]/[0.16] pb-3.5 flex items-baseline justify-between gap-4">
            <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#755A14]">
              ৭. অবশ্যই মনে রাখুন (MUST REMEMBER)
            </h3>
            <span className="text-xs font-semibold text-[#5B4F2A] tabular-nums">
              {toBengaliNumber(qr.mustRemember.length)}টি মূল তথ্য
            </span>
          </div>

          <ol className="space-y-3">
            {qr.mustRemember.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 text-sm sm:text-[15px] text-[#1A232D] leading-relaxed"
              >
                <span className="w-7 h-7 rounded-xl clay-tile text-xs font-bold text-[#755A14] tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                  {toBengaliNumber(String(idx + 1).padStart(2, '0'))}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
