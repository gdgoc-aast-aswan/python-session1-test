import { StudentSession, McqAnswers, CodeAnswers, ExamResultResponse } from '../types/exam';

const STORAGE_KEYS = {
  SESSION: 'gdgoc_python_exam_session',
  MCQ_ANSWERS: 'gdgoc_python_exam_mcq',
  CODE_ANSWERS: 'gdgoc_python_exam_code',
  CURRENT_INDEX: 'gdgoc_python_exam_current_idx',
  RESULT: 'gdgoc_python_exam_result',
  PENDING_SUBMISSION: 'gdgoc_python_exam_pending_payload',
};

export const StorageService = {
  getSession(): StudentSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setSession(session: StudentSession): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } catch (e) {
      console.error('Failed to save session to localStorage', e);
    }
  },

  clearSession(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (e) {
      console.error('Failed to clear session', e);
    }
  },

  getMcqAnswers(): McqAnswers {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MCQ_ANSWERS);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  setMcqAnswers(answers: McqAnswers): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MCQ_ANSWERS, JSON.stringify(answers));
    } catch (e) {
      console.error('Failed to save MCQ answers', e);
    }
  },

  getCodeAnswers(): CodeAnswers {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CODE_ANSWERS);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },

  setCodeAnswers(answers: CodeAnswers): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CODE_ANSWERS, JSON.stringify(answers));
    } catch (e) {
      console.error('Failed to save code answers', e);
    }
  },

  getCurrentIndex(): number {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.CURRENT_INDEX);
      return val !== null ? parseInt(val, 10) : 0;
    } catch {
      return 0;
    }
  },

  setCurrentIndex(index: number): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_INDEX, index.toString());
    } catch (e) {
      console.error('Failed to save current index', e);
    }
  },

  getResult(): ExamResultResponse | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.RESULT);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setResult(result: ExamResultResponse): void {
    try {
      localStorage.setItem(STORAGE_KEYS.RESULT, JSON.stringify(result));
    } catch (e) {
      console.error('Failed to save result', e);
    }
  },

  clearResult(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.RESULT);
    } catch (e) {
      console.error('Failed to clear result', e);
    }
  },

  setPendingSubmission(payload: object): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PENDING_SUBMISSION, JSON.stringify(payload));
    } catch (e) {
      console.error('Failed to store pending submission', e);
    }
  },

  getPendingSubmission(): object | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PENDING_SUBMISSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  clearPendingSubmission(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.PENDING_SUBMISSION);
    } catch (e) {
      console.error('Failed to clear pending submission', e);
    }
  },

  /**
   * After a successful submit: clears the saved answers and the token from localStorage
   * and keeps only the result needed to show the result page.
   */
  clearAnswersAndSession(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      localStorage.removeItem(STORAGE_KEYS.MCQ_ANSWERS);
      localStorage.removeItem(STORAGE_KEYS.CODE_ANSWERS);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_INDEX);
      localStorage.removeItem(STORAGE_KEYS.PENDING_SUBMISSION);
    } catch (e) {
      console.error('Failed to clear exam state', e);
    }
  },
};
