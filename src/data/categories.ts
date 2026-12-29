import { CategoryId, CategoryMeta } from '../types/curriculum';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'aqidah',
    nameBn: 'আকিদা',
    nameEn: 'Aqidah',
    arabicLabel: 'العقيدة',
    order: 1,
  },
  {
    id: 'ibadat',
    nameBn: 'ইবাদাত',
    nameEn: 'Ibadat',
    arabicLabel: 'العبادات',
    order: 2,
  },
  {
    id: 'muamalat',
    nameBn: 'মুআমালাত',
    nameEn: 'Muamalat',
    arabicLabel: 'المعاملات',
    order: 3,
  },
  {
    id: 'muasharat',
    nameBn: 'মুআশারাত',
    nameEn: 'Muasharat',
    arabicLabel: 'المعاشرات',
    order: 4,
  },
  {
    id: 'halal-haram',
    nameBn: 'হালাল-হারাম',
    nameEn: 'Halal & Haram',
    arabicLabel: 'الحلال والحرام',
    order: 5,
  },
  {
    id: 'adab',
    nameBn: 'আদব',
    nameEn: 'Adab',
    arabicLabel: 'الآداب',
    order: 6,
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

export function getCategoryNameBn(categoryId: CategoryId | null): string {
  if (!categoryId) return 'বিভাগ নির্ধারিত নয়';
  return CATEGORY_MAP[categoryId]?.nameBn ?? 'বিভাগ নির্ধারিত নয়';
}
