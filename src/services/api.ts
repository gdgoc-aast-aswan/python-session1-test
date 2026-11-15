import { StudentSession, McqAnswers, CodeAnswers, ExamResultResponse } from '../types/exam';

const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL || '';
const IS_DEV = import.meta.env.DEV;

export interface StartResponse {
  ok: boolean;
  token?: string;
  reason?: 'DUPLICATE' | 'INVALID' | 'SERVER_ERROR';
  message?: string;
}

export interface ResumeResponse {
  ok: boolean;
  reason?: 'DUPLICATE' | 'SUBMITTED' | 'NOT_FOUND' | 'SERVER_ERROR';
  message?: string;
}

/**
 * Standard fetch helper using text/plain to avoid CORS preflight options check
 * as required by Google Apps Script Web App standard architecture.
 */
async function postToScript<T>(payload: object): Promise<T> {
  if (!SCRIPT_URL) {
    throw new Error('MISSING_SCRIPT_URL');
  }

  let response: Response;
  try {
    response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
  } catch (netErr: any) {
    throw new Error('NETWORK_ERROR: ' + (netErr.message || 'Failed to reach server.'));
  }

  const rawText = await response.text();
  let data: any;

  try {
    data = JSON.parse(rawText);
  } catch (parseErr) {
    console.error('Non-JSON response from Google Apps Script:', rawText.substring(0, 300));
    throw new Error(
      'Server is not configured correctly, contact the organizers. (Received non-JSON response from Web App)'
    );
  }

  return data as T;
}

export async function startExamSession(name: string, id: string): Promise<StartResponse> {
  // DEV-ONLY mock: active ONLY when running in Vite development mode without a configured script URL
  if (IS_DEV && !SCRIPT_URL) {
    console.info('[DEV MOCK] Starting session with simulated token (DEV mode only).');
    await new Promise((resolve) => setTimeout(resolve, 350));
    return {
      ok: true,
      token: 'dev-token-' + Math.random().toString(36).substring(2, 10),
    };
  }

  return await postToScript<StartResponse>({
    action: 'start',
    name: name.trim(),
    id: id.trim(),
  });
}

export async function resumeExamSession(id: string, token: string): Promise<ResumeResponse> {
  // DEV-ONLY mock: active ONLY when running in Vite development mode without a configured script URL
  if (IS_DEV && !SCRIPT_URL) {
    console.info('[DEV MOCK] Resuming session (DEV mode only).');
    return { ok: true };
  }

  return await postToScript<ResumeResponse>({
    action: 'resume',
    id: id.trim(),
    token,
  });
}

/**
 * Submit exam answers with automatic retry with exponential backoff on transient network failures.
 */
export async function submitExamAnswers(
  session: StudentSession,
  mcqAnswers: McqAnswers,
  codeAnswers: CodeAnswers,
  maxRetries: number = 2
): Promise<ExamResultResponse> {
  // DEV-ONLY mock: active ONLY when running in Vite development mode without a configured script URL
  if (IS_DEV && !SCRIPT_URL) {
    console.info('[DEV MOCK] Submitting answers and returning placeholder results (DEV mode only).');
    await new Promise((resolve) => setTimeout(resolve, 600));

    const mockMcqReview = Object.keys(mcqAnswers).map((k) => ({
      id: Number(k),
      selected: mcqAnswers[Number(k)],
      correct: '?',
      isCorrect: false,
    }));

    const mockCodeReview = Object.keys(codeAnswers).map((k) => ({
      id: Number(k),
      pass: false,
      expectedOutput: '[Dev Mock Expected Output]',
      solution: '# Model solutions are only provided by the Google Apps Script backend.',
      studentCode: codeAnswers[Number(k)]?.code || '',
      studentOutput: codeAnswers[Number(k)]?.output || '',
    }));

    return {
      ok: true,
      mcqScore: 0,
      codeScore: 0,
      total: 0,
      review: {
        mcq: mockMcqReview,
        code: mockCodeReview,
      },
    };
  }

  let attempt = 0;
  let lastError: any = null;

  while (attempt <= maxRetries) {
    try {
      return await postToScript<ExamResultResponse>({
        action: 'submit',
        name: session.name.trim(),
        id: session.id.trim(),
        token: session.token,
        mcqAnswers,
        codeAnswers,
      });
    } catch (err: any) {
      lastError = err;
      // Do not retry on non-JSON server configuration errors
      if (err.message && err.message.includes('Server is not configured correctly')) {
        throw err;
      }

      attempt++;
      if (attempt <= maxRetries) {
        const delay = Math.pow(2, attempt) * 600; // 1200ms, 2400ms...
        console.warn(`[API] Submission attempt ${attempt} failed. Retrying in ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  throw lastError;
}
