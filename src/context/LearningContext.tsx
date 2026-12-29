import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ClassProgressRecord,
  ClassStudyStatus,
  ExamAttempt,
  ReminderFrequency,
  StudentLearningState,
} from '../types/curriculum';
import { learningStorage } from '../services/storage';
import { ALL_CLASSES, getPublishedClasses } from '../data/classes';

interface LearningContextValue {
  state: StudentLearningState;
  publishedCount: number;
  completedCount: number;
  inProgressCount: number;
  overallProgressPercent: number;
  getClassProgress: (classId: string) => ClassProgressRecord;
  markClassVisited: (classId: string, isPublished: boolean) => void;
  setClassStatus: (classId: string, status: ClassStudyStatus) => void;
  toggleTopicCompleted: (classId: string, topicId: string) => void;
  markQuickRevisionReviewed: (classId: string) => void;
  toggleClassBookmark: (classId: string) => void;
  isClassBookmarked: (classId: string) => boolean;
  toggleTopicBookmark: (classId: string, topicId: string) => void;
  isTopicBookmarked: (classId: string, topicId: string) => boolean;
  toggleQuestionBookmark: (classId: string, questionId: string) => void;
  isQuestionBookmarked: (classId: string, questionId: string) => boolean;
  toggleHighlight: (classId: string, itemKey: string) => void;
  isHighlighted: (classId: string, itemKey: string) => boolean;
  savePersonalNote: (classId: string, content: string) => void;
  deletePersonalNote: (classId: string) => void;
  recordExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'completedAt'>) => ExamAttempt;
  markWrongAnswerMastered: (classId: string, questionId: string) => void;
  updateReminderSettings: (patch: {
    enabled?: boolean;
    frequency?: ReminderFrequency;
    preferredTime?: string;
  }) => void;
  toggleClassReminder: (classId: string) => void;
  exportBackup: () => string;
  importBackup: (json: string) => boolean;
  resetAllProgress: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

const DEFAULT_PROGRESS: ClassProgressRecord = {
  status: 'not-started',
  completedTopicIds: [],
};

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudentLearningState>(() => learningStorage.load());

  useEffect(() => {
    learningStorage.save(state);
  }, [state]);

  const getClassProgress = useCallback(
    (classId: string): ClassProgressRecord => {
      return state.classProgress[classId] ?? DEFAULT_PROGRESS;
    },
    [state.classProgress]
  );

  const markClassVisited = useCallback((classId: string, isPublished: boolean) => {
    if (!isPublished) return;
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = prev.classProgress[classId] ?? DEFAULT_PROGRESS;
      const nextStatus: ClassStudyStatus =
        existing.status === 'not-started' ? 'in-progress' : existing.status;

      const nextRecent = [
        classId,
        ...prev.recentlyStudiedIds.filter((id) => id !== classId),
      ].slice(0, 6);

      return {
        ...prev,
        classProgress: {
          ...prev.classProgress,
          [classId]: {
            ...existing,
            status: nextStatus,
            lastVisitedAt: now,
          },
        },
        recentlyStudiedIds: nextRecent,
      };
    });
  }, []);

  const setClassStatus = useCallback((classId: string, status: ClassStudyStatus) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = prev.classProgress[classId] ?? DEFAULT_PROGRESS;
      const nextRecent =
        status !== 'not-started'
          ? [classId, ...prev.recentlyStudiedIds.filter((id) => id !== classId)].slice(0, 6)
          : prev.recentlyStudiedIds;

      return {
        ...prev,
        classProgress: {
          ...prev.classProgress,
          [classId]: {
            ...existing,
            status,
            lastVisitedAt: now,
          },
        },
        recentlyStudiedIds: nextRecent,
      };
    });
  }, []);

  const toggleTopicCompleted = useCallback((classId: string, topicId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = prev.classProgress[classId] ?? DEFAULT_PROGRESS;
      const exists = existing.completedTopicIds.includes(topicId);
      const completedTopicIds = exists
        ? existing.completedTopicIds.filter((id) => id !== topicId)
        : [...existing.completedTopicIds, topicId];

      const nextStatus: ClassStudyStatus =
        existing.status === 'completed'
          ? 'completed'
          : completedTopicIds.length > 0
            ? 'in-progress'
            : existing.status;

      return {
        ...prev,
        classProgress: {
          ...prev.classProgress,
          [classId]: {
            ...existing,
            status: nextStatus,
            completedTopicIds,
            lastVisitedAt: now,
          },
        },
      };
    });
  }, []);

  const markQuickRevisionReviewed = useCallback((classId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const existing = prev.classProgress[classId] ?? DEFAULT_PROGRESS;
      return {
        ...prev,
        classProgress: {
          ...prev.classProgress,
          [classId]: {
            ...existing,
            quickRevisionReviewedAt: now,
            lastVisitedAt: now,
          },
        },
      };
    });
  }, []);

  const toggleClassBookmark = useCallback((classId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedClassIds.includes(classId);
      return {
        ...prev,
        bookmarkedClassIds: exists
          ? prev.bookmarkedClassIds.filter((id) => id !== classId)
          : [classId, ...prev.bookmarkedClassIds],
      };
    });
  }, []);

  const isClassBookmarked = useCallback(
    (classId: string) => state.bookmarkedClassIds.includes(classId),
    [state.bookmarkedClassIds]
  );

  const toggleTopicBookmark = useCallback((classId: string, topicId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const exists = prev.bookmarkedTopics.some(
        (t) => t.classId === classId && t.topicId === topicId
      );
      return {
        ...prev,
        bookmarkedTopics: exists
          ? prev.bookmarkedTopics.filter(
              (t) => !(t.classId === classId && t.topicId === topicId)
            )
          : [{ classId, topicId, savedAt: now }, ...prev.bookmarkedTopics],
      };
    });
  }, []);

  const isTopicBookmarked = useCallback(
    (classId: string, topicId: string) =>
      state.bookmarkedTopics.some((t) => t.classId === classId && t.topicId === topicId),
    [state.bookmarkedTopics]
  );

  const toggleQuestionBookmark = useCallback((classId: string, questionId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const exists = prev.bookmarkedQuestions.some(
        (q) => q.classId === classId && q.questionId === questionId
      );
      return {
        ...prev,
        bookmarkedQuestions: exists
          ? prev.bookmarkedQuestions.filter(
              (q) => !(q.classId === classId && q.questionId === questionId)
            )
          : [{ classId, questionId, savedAt: now }, ...prev.bookmarkedQuestions],
      };
    });
  }, []);

  const isQuestionBookmarked = useCallback(
    (classId: string, questionId: string) =>
      state.bookmarkedQuestions.some(
        (q) => q.classId === classId && q.questionId === questionId
      ),
    [state.bookmarkedQuestions]
  );

  const toggleHighlight = useCallback((classId: string, itemKey: string) => {
    setState((prev) => {
      const list = prev.highlights[classId] ?? [];
      const exists = list.includes(itemKey);
      return {
        ...prev,
        highlights: {
          ...prev.highlights,
          [classId]: exists ? list.filter((k) => k !== itemKey) : [...list, itemKey],
        },
      };
    });
  }, []);

  const isHighlighted = useCallback(
    (classId: string, itemKey: string) => {
      return (state.highlights[classId] ?? []).includes(itemKey);
    },
    [state.highlights]
  );

  const savePersonalNote = useCallback((classId: string, content: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [classId]: {
          classId,
          content,
          updatedAt: now,
        },
      },
    }));
  }, []);

  const deletePersonalNote = useCallback((classId: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      delete nextNotes[classId];
      return {
        ...prev,
        notes: nextNotes,
      };
    });
  }, []);

  const recordExamAttempt = useCallback(
    (attemptInput: Omit<ExamAttempt, 'id' | 'completedAt'>): ExamAttempt => {
      const now = new Date().toISOString();
      const attempt: ExamAttempt = {
        ...attemptInput,
        id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        completedAt: now,
      };

      setState((prev) => {
        const nextWrongAnswers = { ...prev.wrongAnswers };
        for (const ans of attempt.answers) {
          const key = `${ans.classId}::${ans.questionId}`;
          if (!ans.isCorrect) {
            const existing = nextWrongAnswers[key];
            nextWrongAnswers[key] = {
              key,
              classId: ans.classId,
              questionId: ans.questionId,
              wrongCount: (existing?.wrongCount ?? 0) + 1,
              lastMissedAt: now,
              mastered: false,
            };
          } else if (nextWrongAnswers[key]) {
            nextWrongAnswers[key] = {
              ...nextWrongAnswers[key],
              mastered: true,
            };
          }
        }

        return {
          ...prev,
          examAttempts: [attempt, ...prev.examAttempts].slice(0, 100),
          wrongAnswers: nextWrongAnswers,
        };
      });

      return attempt;
    },
    []
  );

  const markWrongAnswerMastered = useCallback((classId: string, questionId: string) => {
    const key = `${classId}::${questionId}`;
    setState((prev) => {
      const existing = prev.wrongAnswers[key];
      if (!existing) return prev;
      return {
        ...prev,
        wrongAnswers: {
          ...prev.wrongAnswers,
          [key]: {
            ...existing,
            mastered: true,
          },
        },
      };
    });
  }, []);

  const updateReminderSettings = useCallback(
    (patch: {
      enabled?: boolean;
      frequency?: ReminderFrequency;
      preferredTime?: string;
    }) => {
      setState((prev) => ({
        ...prev,
        reminders: {
          ...prev.reminders,
          ...patch,
          lastUpdatedAt: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const toggleClassReminder = useCallback((classId: string) => {
    setState((prev) => {
      const exists = prev.reminders.scheduledClassIds.includes(classId);
      return {
        ...prev,
        reminders: {
          ...prev.reminders,
          scheduledClassIds: exists
            ? prev.reminders.scheduledClassIds.filter((id) => id !== classId)
            : [...prev.reminders.scheduledClassIds, classId],
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });
  }, []);

  const exportBackup = useCallback(() => learningStorage.exportJson(state), [state]);

  const importBackup = useCallback((json: string) => {
    const parsed = learningStorage.parseImportedJson(json);
    if (!parsed) return false;
    setState(parsed);
    return true;
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh = learningStorage.clear();
    setState(fresh);
  }, []);

  const metrics = useMemo(() => {
    const published = getPublishedClasses();
    const publishedIds = new Set(published.map((c) => c.id));
    let completed = 0;
    let inProgress = 0;

    for (const [classId, record] of Object.entries(state.classProgress)) {
      if (!publishedIds.has(classId)) continue;
      if (record.status === 'completed') completed += 1;
      else if (record.status === 'in-progress') inProgress += 1;
    }

    const total = ALL_CLASSES.length;
    const overallProgressPercent =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      publishedCount: published.length,
      completedCount: completed,
      inProgressCount: inProgress,
      overallProgressPercent,
    };
  }, [state.classProgress]);

  const value = useMemo<LearningContextValue>(
    () => ({
      state,
      ...metrics,
      getClassProgress,
      markClassVisited,
      setClassStatus,
      toggleTopicCompleted,
      markQuickRevisionReviewed,
      toggleClassBookmark,
      isClassBookmarked,
      toggleTopicBookmark,
      isTopicBookmarked,
      toggleQuestionBookmark,
      isQuestionBookmarked,
      toggleHighlight,
      isHighlighted,
      savePersonalNote,
      deletePersonalNote,
      recordExamAttempt,
      markWrongAnswerMastered,
      updateReminderSettings,
      toggleClassReminder,
      exportBackup,
      importBackup,
      resetAllProgress,
    }),
    [
      state,
      metrics,
      getClassProgress,
      markClassVisited,
      setClassStatus,
      toggleTopicCompleted,
      markQuickRevisionReviewed,
      toggleClassBookmark,
      isClassBookmarked,
      toggleTopicBookmark,
      isTopicBookmarked,
      toggleQuestionBookmark,
      isQuestionBookmarked,
      toggleHighlight,
      isHighlighted,
      savePersonalNote,
      deletePersonalNote,
      recordExamAttempt,
      markWrongAnswerMastered,
      updateReminderSettings,
      toggleClassReminder,
      exportBackup,
      importBackup,
      resetAllProgress,
    ]
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
