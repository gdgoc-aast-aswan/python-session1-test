export interface ExamMeta {
  title: string;
  event: string;
  pointsPerQuestion: number;
  totalPoints: number;
}

export interface McqOption {
  key: string;
  text: string;
}

export interface McqQuestion {
  id: number;
  topic: string;
  question: string;
  code: string;
  optionsAreCode: boolean;
  options: McqOption[];
}

export interface CodeQuestion {
  id: number;
  title: string;
  scenario: string;
  task: string;
  expectedOutput: string;
  hint: string;
  starter: string;
}

export interface ExamData {
  exam: ExamMeta;
  mcq: McqQuestion[];
  code: CodeQuestion[];
}

export interface StudentSession {
  name: string;
  id: string;
  token: string;
}

export interface McqAnswers {
  [questionId: number]: string;
}

export interface CodeAnswerSubmission {
  code: string;
  output: string;
  error?: string;
}

export interface CodeAnswers {
  [questionId: number]: CodeAnswerSubmission;
}

export interface McqReviewItem {
  id: number;
  selected: string;
  correct: string;
  isCorrect: boolean;
}

export interface CodeReviewItem {
  id: number;
  pass: boolean;
  expectedOutput: string;
  solution: string;
  studentCode?: string;
  studentOutput?: string;
}

export interface SubmissionReview {
  mcq: McqReviewItem[];
  code: CodeReviewItem[];
}

export interface ExamResultResponse {
  ok: boolean;
  mcqScore: number;
  codeScore: number;
  total: number;
  review?: SubmissionReview;
  replayed?: boolean;
  reason?: string;
  message?: string;
}

export type ExamStep = 'welcome' | 'register' | 'exam' | 'submitting' | 'result';
