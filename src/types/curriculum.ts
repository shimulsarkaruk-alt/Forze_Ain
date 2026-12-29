export type CategoryId =
  | 'aqidah'
  | 'ibadat'
  | 'muamalat'
  | 'muasharat'
  | 'halal-haram'
  | 'adab';

export interface CategoryMeta {
  id: CategoryId;
  nameBn: string;
  nameEn: string;
  arabicLabel: string;
  order: number;
}

export interface QuranReference {
  id: string;
  arabic: string;
  translation: string;
  surah: string;
  ayahNumber: string;
  note?: string;
}

export interface HadithReference {
  id: string;
  arabic?: string;
  translation: string;
  source: string;
  hadithNumber?: string;
  narrator?: string;
  grade?: string;
}

export interface StudyTopic {
  id: string;
  order: number;
  title: string;
  summary?: string;
  explanation: string[];
  quranReferences?: QuranReference[];
  hadithReferences?: HadithReference[];
  keyPoints?: string[];
}

export interface SummaryTableRow {
  topic: string;
  rulingOrKeyPoint: string;
  reference?: string;
}

export interface KeyPrincipleItem {
  title: string;
  detail: string;
}

export type RulingLegalityStatus = 'জায়েজ' | 'নাজায়েজ' | 'শর্তসাপেক্ষ';

export interface ComparativeRulingRow {
  item: string;
  status: RulingLegalityStatus;
  conditionOrNote: string;
}

export interface KeyNumberFact {
  label: string;
  value: string;
  context?: string;
}

export interface RelatedDistinctionRow {
  conceptA: string;
  conceptB: string;
  difference: string;
}

export interface QuickRevisionSheet {
  summaryTable: SummaryTableRow[];
  keyPrinciples: KeyPrincipleItem[];
  comparativeTable?: ComparativeRulingRow[];
  keyNumbersAndFacts: KeyNumberFact[];
  relatedDistinctions: RelatedDistinctionRow[];
  examImportantFacts: string[];
  mustRemember: string[];
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  isImportant?: boolean;
  topicId?: string;
}

export interface ClassOverview {
  introduction: string;
  learningObjectives: string[];
  mainPoints: string[];
}

export interface ClassModule {
  id: string;
  number: number;
  /** False until the corresponding PDF study sheet is imported */
  isPublished: boolean;
  /** Empty string until PDF content is provided */
  title: string;
  subtitle?: string;
  /** Null until assigned based on actual PDF subject matter */
  category: CategoryId | null;
  pdfSourceName?: string;
  updatedAt?: string;
  overview: ClassOverview;
  detailedStudy: StudyTopic[];
  quickRevision: QuickRevisionSheet;
  mcqs: MCQQuestion[];
}

/* ---------------- Student Learning State Types ---------------- */

export type ClassStudyStatus = 'not-started' | 'in-progress' | 'completed';

export interface ClassProgressRecord {
  status: ClassStudyStatus;
  lastVisitedAt?: string;
  completedTopicIds: string[];
  quickRevisionReviewedAt?: string;
}

export interface TopicBookmark {
  classId: string;
  topicId: string;
  savedAt: string;
}

export interface QuestionBookmark {
  classId: string;
  questionId: string;
  savedAt: string;
}

export interface PersonalNote {
  classId: string;
  content: string;
  updatedAt: string;
}

export interface ExamAnswerRecord {
  questionId: string;
  classId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
}

export interface ExamAttempt {
  id: string;
  mode: 'class' | 'retry-mistakes' | 'mock';
  classId?: string;
  title: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
  answers: ExamAnswerRecord[];
  wrongQuestionIds: string[];
}

export interface WrongAnswerRecord {
  key: string; // `${classId}::${questionId}`
  classId: string;
  questionId: string;
  wrongCount: number;
  lastMissedAt: string;
  mastered: boolean;
}

export type ReminderFrequency = 'daily' | 'every-2-days' | 'weekly';

export interface RevisionReminderConfig {
  enabled: boolean;
  frequency: ReminderFrequency;
  preferredTime: string;
  scheduledClassIds: string[];
  lastUpdatedAt?: string;
}

export interface StudentLearningState {
  schemaVersion: number;
  classProgress: Record<string, ClassProgressRecord>;
  bookmarkedClassIds: string[];
  bookmarkedTopics: TopicBookmark[];
  bookmarkedQuestions: QuestionBookmark[];
  /** Map of classId -> array of highlighted item IDs (topic or keypoint keys) */
  highlights: Record<string, string[]>;
  notes: Record<string, PersonalNote>;
  examAttempts: ExamAttempt[];
  wrongAnswers: Record<string, WrongAnswerRecord>;
  recentlyStudiedIds: string[];
  reminders: RevisionReminderConfig;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'classes'; category?: CategoryId | 'all' }
  | { page: 'class-detail'; classId: string; section?: ClassSectionTab }
  | { page: 'revision'; tab?: RevisionHubTab }
  | { page: 'search'; initialQuery?: string };

export type ClassSectionTab =
  | 'overview'
  | 'detailed-study'
  | 'quick-revision'
  | 'mcq-exam'
  | 'revision';

export type RevisionHubTab =
  | 'quick-sheets'
  | 'bookmarks'
  | 'notes'
  | 'mistakes'
  | 'reminders';
