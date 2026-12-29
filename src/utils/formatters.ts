import { ClassStudyStatus } from '../types/curriculum';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatClassNumberBn(num: number): string {
  const padded = String(num).padStart(2, '0');
  return toBengaliNumber(padded);
}

export function formatClassNumberEn(num: number): string {
  return String(num).padStart(2, '0');
}

export function getStatusLabelBn(
  isPublished: boolean,
  status: ClassStudyStatus
): string {
  if (!isPublished) {
    return 'কনটেন্ট অপেক্ষমাণ';
  }
  switch (status) {
    case 'completed':
      return 'সম্পন্ন';
    case 'in-progress':
      return 'অধ্যয়ন চলমান';
    case 'not-started':
    default:
      return 'শুরু হয়নি';
  }
}

export function formatDateBn(isoString?: string): string {
  if (!isoString) return '—';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('bn-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return '—';
  }
}

export function formatDateTimeBn(isoString?: string): string {
  if (!isoString) return '—';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('bn-BD', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '—';
  }
}
