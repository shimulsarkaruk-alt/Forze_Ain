import { CategoryId } from '../types/curriculum';

export interface CategoryClayTheme {
  cardClass: string;
  tileClass: string;
  accentText: string;
  badgeBg: string;
  dotColor: string;
}

export const CATEGORY_CLAY_THEMES: Record<CategoryId, CategoryClayTheme> = {
  aqidah: {
    cardClass: 'clay-sky',
    tileClass: 'clay-tile-sky',
    accentText: 'text-[#285686]',
    badgeBg: 'bg-[#DCEBF8]/90 text-[#285686]',
    dotColor: 'bg-[#4B85C4]',
  },
  ibadat: {
    cardClass: 'clay-mint',
    tileClass: 'clay-tile-mint',
    accentText: 'text-[#1F6040]',
    badgeBg: 'bg-[#D7EFE0]/90 text-[#1F6040]',
    dotColor: 'bg-[#3D8D60]',
  },
  muamalat: {
    cardClass: 'clay-peach',
    tileClass: 'clay-tile-peach',
    accentText: 'text-[#8C4920]',
    badgeBg: 'bg-[#F8DFCC]/90 text-[#8C4920]',
    dotColor: 'bg-[#C97643]',
  },
  muasharat: {
    cardClass: 'clay-lavender',
    tileClass: 'clay-tile-lavender',
    accentText: 'text-[#543B94]',
    badgeBg: 'bg-[#E5DCF7]/90 text-[#543B94]',
    dotColor: 'bg-[#7A60C6]',
  },
  'halal-haram': {
    cardClass: 'clay-yellow',
    tileClass: 'clay-tile-yellow',
    accentText: 'text-[#755A14]',
    badgeBg: 'bg-[#F8EBB8]/90 text-[#755A14]',
    dotColor: 'bg-[#C29A2B]',
  },
  adab: {
    cardClass: 'clay-blush',
    tileClass: 'clay-tile-blush',
    accentText: 'text-[#8A3A57]',
    badgeBg: 'bg-[#F7DCE6]/90 text-[#8A3A57]',
    dotColor: 'bg-[#C15C7E]',
  },
};

export function getCategoryClayTheme(categoryId: CategoryId | null): CategoryClayTheme {
  if (!categoryId) {
    return {
      cardClass: 'clay-white',
      tileClass: 'clay-tile',
      accentText: 'text-[#4E5B69]',
      badgeBg: 'bg-white/70 text-[#4E5B69]',
      dotColor: 'bg-[#8A97A5]',
    };
  }
  return CATEGORY_CLAY_THEMES[categoryId];
}
