import { CategoryId, ClassModule } from '../../types/curriculum';
import { class01 } from './class-01';
import { class02 } from './class-02';
import { class03 } from './class-03';
import { class04 } from './class-04';
import { class05 } from './class-05';
import { class06 } from './class-06';
import { class07 } from './class-07';
import { class08 } from './class-08';
import { class09 } from './class-09';
import { class10 } from './class-10';
import { class11 } from './class-11';
import { class12 } from './class-12';
import { class13 } from './class-13';
import { class14 } from './class-14';
import { class15 } from './class-15';
import { class16 } from './class-16';
import { class17 } from './class-17';
import { class18 } from './class-18';
import { class19 } from './class-19';
import { class20 } from './class-20';
import { class21 } from './class-21';
import { class22 } from './class-22';
import { class23 } from './class-23';
import { class24 } from './class-24';
import { class25 } from './class-25';
import { class26 } from './class-26';
import { class27 } from './class-27';

export const TOTAL_CURRICULUM_CLASSES = 27;

/**
 * Central Registry of all 27 isolated Class Modules.
 * Updating any individual `class-XX.ts` automatically reflects across
 * Home, All Classes, Class Details, Quick Revision, MCQ Exam, Mock Exam, and Search.
 */
export const ALL_CLASSES: ClassModule[] = [
  class01,
  class02,
  class03,
  class04,
  class05,
  class06,
  class07,
  class08,
  class09,
  class10,
  class11,
  class12,
  class13,
  class14,
  class15,
  class16,
  class17,
  class18,
  class19,
  class20,
  class21,
  class22,
  class23,
  class24,
  class25,
  class26,
  class27,
];

export function getClassById(classId: string): ClassModule | undefined {
  return ALL_CLASSES.find((cls) => cls.id === classId);
}

export function getPublishedClasses(): ClassModule[] {
  return ALL_CLASSES.filter((cls) => cls.isPublished);
}

export function getClassesByCategory(categoryId: CategoryId): ClassModule[] {
  return ALL_CLASSES.filter((cls) => cls.category === categoryId);
}

export function getAdjacentClasses(classId: string): {
  previous: ClassModule | null;
  next: ClassModule | null;
} {
  const index = ALL_CLASSES.findIndex((cls) => cls.id === classId);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? ALL_CLASSES[index - 1] : null,
    next: index < ALL_CLASSES.length - 1 ? ALL_CLASSES[index + 1] : null,
  };
}
