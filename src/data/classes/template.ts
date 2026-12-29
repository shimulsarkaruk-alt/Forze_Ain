import { ClassModule } from '../../types/curriculum';

/**
 * Creates a strictly empty placeholder module for a class whose PDF study sheet
 * has not yet been uploaded.
 *
 * When adding real content from a PDF, replace the placeholder export in the
 * corresponding `src/data/classes/class-XX.ts` file with `isPublished: true`
 * and the verified content from that PDF only.
 */
export function createPlaceholderClass(number: number): ClassModule {
  const padded = String(number).padStart(2, '0');
  return {
    id: `class-${padded}`,
    number,
    isPublished: false,
    title: '',
    subtitle: '',
    category: null,
    overview: {
      introduction: '',
      learningObjectives: [],
      mainPoints: [],
    },
    detailedStudy: [],
    quickRevision: {
      summaryTable: [],
      keyPrinciples: [],
      comparativeTable: [],
      keyNumbersAndFacts: [],
      relatedDistinctions: [],
      examImportantFacts: [],
      mustRemember: [],
    },
    mcqs: [],
  };
}
