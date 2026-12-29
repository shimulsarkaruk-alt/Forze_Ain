import { HadithReference, QuranReference } from '../types/curriculum';

export function QuranReferenceCard({ item }: { item: QuranReference }) {
  return (
    <figure className="clay-yellow p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4 border-b border-[#8C6D1E]/[0.16] pb-2.5 text-xs text-[#755A14]">
        <span className="font-bold">পবিত্র কুরআনের আয়াত</span>
        <span className="text-[#5B4F2A] tabular-nums font-medium">
          সূরা {item.surah} · আয়াত {item.ayahNumber}
        </span>
      </div>

      <p
        dir="rtl"
        lang="ar"
        className="font-arabic text-2xl sm:text-[26px] text-[#1A232D] text-right leading-[2.2]"
      >
        {item.arabic}
      </p>

      <blockquote className="text-sm sm:text-[15px] text-[#2F2B1E] leading-relaxed">
        “{item.translation}”
      </blockquote>

      {item.note && (
        <figcaption className="text-xs text-[#5B4F2A] pt-2 border-t border-[#8C6D1E]/[0.14]">
          টীকা: {item.note}
        </figcaption>
      )}
    </figure>
  );
}

export function HadithReferenceCard({ item }: { item: HadithReference }) {
  return (
    <figure className="clay-mint p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F6040]/[0.14] pb-2.5 text-xs">
        <span className="font-bold text-[#1F6040]">হাদিস শরীফ</span>
        <span className="text-[#2F6A48] tabular-nums font-medium">
          {item.source}
          {item.hadithNumber ? ` · হাদিস ${item.hadithNumber}` : ''}
          {item.grade ? ` · ${item.grade}` : ''}
        </span>
      </div>

      {item.arabic && (
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-xl sm:text-2xl text-[#1A232D] text-right leading-[2.15]"
        >
          {item.arabic}
        </p>
      )}

      <blockquote className="text-sm sm:text-[15px] text-[#1F2D25] leading-relaxed">
        {item.narrator && (
          <span className="text-[#2F6A48] font-medium">{item.narrator} বর্ণনা করেন— </span>
        )}
        “{item.translation}”
      </blockquote>
    </figure>
  );
}
