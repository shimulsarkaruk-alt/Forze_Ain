import { StudentLearningState } from '../types/curriculum';

const STORAGE_KEY = 'forze_ain_student_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export function createDefaultStudentState(): StudentLearningState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    classProgress: {},
    bookmarkedClassIds: [],
    bookmarkedTopics: [],
    bookmarkedQuestions: [],
    highlights: {},
    notes: {},
    examAttempts: [],
    wrongAnswers: {},
    recentlyStudiedIds: [],
    reminders: {
      enabled: false,
      frequency: 'daily',
      preferredTime: '20:00',
      scheduledClassIds: [],
    },
  };
}

/**
 * Persistence Repository Interface
 * Currently backed by browser localStorage for zero-latency offline & deployed SPA reliability.
 * Abstracted cleanly so a cloud database sync adapter can be attached later without modifying UI components.
 */
export const learningStorage = {
  load(): StudentLearningState {
    if (typeof window === 'undefined') {
      return createDefaultStudentState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultStudentState();
      const parsed = JSON.parse(raw) as Partial<StudentLearningState>;
      const defaults = createDefaultStudentState();
      return {
        ...defaults,
        ...parsed,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        classProgress: parsed.classProgress ?? {},
        bookmarkedClassIds: Array.isArray(parsed.bookmarkedClassIds)
          ? parsed.bookmarkedClassIds
          : [],
        bookmarkedTopics: Array.isArray(parsed.bookmarkedTopics)
          ? parsed.bookmarkedTopics
          : [],
        bookmarkedQuestions: Array.isArray(parsed.bookmarkedQuestions)
          ? parsed.bookmarkedQuestions
          : [],
        highlights: parsed.highlights ?? {},
        notes: parsed.notes ?? {},
        examAttempts: Array.isArray(parsed.examAttempts)
          ? parsed.examAttempts
          : [],
        wrongAnswers: parsed.wrongAnswers ?? {},
        recentlyStudiedIds: Array.isArray(parsed.recentlyStudiedIds)
          ? parsed.recentlyStudiedIds
          : [],
        reminders: {
          ...defaults.reminders,
          ...(parsed.reminders ?? {}),
          scheduledClassIds: Array.isArray(parsed.reminders?.scheduledClassIds)
            ? parsed.reminders.scheduledClassIds
            : [],
        },
      };
    } catch {
      return createDefaultStudentState();
    }
  },

  save(state: StudentLearningState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or unavailable; fail gracefully without crashing UI
    }
  },

  exportJson(state: StudentLearningState): string {
    return JSON.stringify(state, null, 2);
  },

  parseImportedJson(raw: string): StudentLearningState | null {
    try {
      const parsed = JSON.parse(raw) as Partial<StudentLearningState>;
      if (!parsed || typeof parsed !== 'object') return null;
      const defaults = createDefaultStudentState();
      return {
        ...defaults,
        ...parsed,
        schemaVersion: CURRENT_SCHEMA_VERSION,
      };
    } catch {
      return null;
    }
  },

  clear(): StudentLearningState {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    return createDefaultStudentState();
  },
};
