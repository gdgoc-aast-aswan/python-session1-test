import { StudentSession, McqAnswers, CodeAnswers, ExamResultResponse } from '../types/exam';

const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL || '';
const IS_DEV = import.meta.env.DEV;

// Session-level flag tracking if any request has succeeded in this session
// Used for genuine misconfiguration heuristic (C2)
let hasHadSuccessfulRequest = false;

export interface StartResponse {
  ok: boolean;
  token?: string;
  reused?: boolean;
  reason?: 'DUPLICATE' | 'INVALID_INPUT' | 'BUSY' | 'SERVER_ERROR' | string;
  message?: string;
}

export interface ResumeResponse {
  ok: boolean;
  reason?: 'DUPLICATE' | 'SUBMITTED' | 'NOT_FOUND' | 'BUSY' | 'SERVER_ERROR' | string;
  message?: string;
}

interface RequestAttemptResult<T> {
  success: boolean;
  data?: T;
  isNonJson?: boolean;
  isTransient?: boolean;
  errorMessage?: string;
}

/**
 * Execute a single HTTP request with an AbortController timeout of 40s (C3).
 */
async function executeSingleAttempt<T>(payload: object): Promise<RequestAttemptResult<T>> {
  if (!SCRIPT_URL) {
    throw new Error('MISSING_SCRIPT_URL');
  }

  const controller = new AbortController();
  const timeoutTimer = setTimeout(() => controller.abort(), 40000); // 40-second timeout

  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let data: any;

    try {
      data = JSON.parse(rawText);
    } catch {
      return {
        success: false,
        isNonJson: true,
        isTransient: true,
        errorMessage: 'Non-JSON response received from server.',
      };
    }

    // Success response from backend
    if (data.ok === true) {
      hasHadSuccessfulRequest = true;
      return {
        success: true,
        data: data as T,
      };
    }

    // Server-level transient rejection that should trigger automatic retry
    const reason = data.reason;
    if (reason === 'BUSY' || reason === 'SERVER_ERROR') {
      return {
        success: false,
        isTransient: true,
        data: data as T,
        errorMessage: data.message || `Server reported ${reason}`,
      };
    }

    // Definitive rejection (DUPLICATE, INVALID_INPUT, SUBMITTED without replay, REJECTED, NOT_FOUND)
    // Return data immediately and terminate retries
    return {
      success: true,
      data: data as T,
    };
  } catch (err: any) {
    const isTimeout = err.name === 'AbortError';
    return {
      success: false,
      isTransient: true,
      errorMessage: isTimeout
        ? 'Request timed out after 40 seconds.'
        : `Network error: ${err.message || 'Failed to reach server.'}`,
    };
  } finally {
    clearTimeout(timeoutTimer);
  }
}

/**
 * Fetch helper with full-jitter exponential backoff (C3) and transient error handling (C2).
 */
async function postToScriptWithRetry<T>(
  payload: object,
  maxRetries: number = 6,
  onStatusUpdate?: (status: string) => void
): Promise<T> {
  let nonJsonCount = 0;
  let lastErrorMsg = 'Failed to communicate with server.';
  let lastData: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const result = await executeSingleAttempt<T>(payload);

    if (result.success && result.data) {
      return result.data;
    }

    if (result.isNonJson) {
      nonJsonCount++;
    }

    lastErrorMsg = result.errorMessage || lastErrorMsg;
    lastData = result.data;

    // If error is not transient, do not retry further
    if (!result.isTransient) {
      if (result.data) return result.data;
      throw new Error(lastErrorMsg);
    }

    // Full-jitter exponential backoff: delay = random(0, min(10000, 1000 * 2^attempt)) ms
    if (attempt < maxRetries) {
      const cap = Math.min(10000, 1000 * Math.pow(2, attempt));
      const delay = Math.floor(Math.random() * cap);
      onStatusUpdate?.(`Server is busy, retrying automatically… (attempt ${attempt} of ${maxRetries})`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  // C2 Heuristic: only show "Server is not configured correctly" if EVERY retry ended in non-JSON
  // AND it happened on the very first request of the session
  if (nonJsonCount === maxRetries && !hasHadSuccessfulRequest) {
    throw new Error(
      'Server is not configured correctly, contact the organizers. (Received non-JSON response from Web App)'
    );
  }

  if (lastData) {
    return lastData as T;
  }

  throw new Error(
    'Server is busy or unreachable. Your answers are safely preserved in your browser. Please retry.'
  );
}

export async function startExamSession(
  name: string,
  id: string,
  clientNonce: string,
  onStatusUpdate?: (status: string) => void
): Promise<StartResponse> {
  // DEV-ONLY mock: active ONLY when running in Vite development mode without a configured script URL
  if (IS_DEV && !SCRIPT_URL) {
    console.info('[DEV MOCK] Starting session with simulated token (DEV mode only).');
    await new Promise((resolve) => setTimeout(resolve, 350));
    return {
      ok: true,
      token: 'dev-token-' + Math.random().toString(36).substring(2, 10),
    };
  }

  return await postToScriptWithRetry<StartResponse>(
    {
      action: 'start',
      name: name.trim(),
      id: id.trim(),
      clientNonce: clientNonce.trim(),
    },
    6, // C3: up to 6 attempts
    onStatusUpdate
  );
}

export async function resumeExamSession(
  id: string,
  token: string,
  onStatusUpdate?: (status: string) => void
): Promise<ResumeResponse> {
  // DEV-ONLY mock: active ONLY when running in Vite development mode without a configured script URL
  if (IS_DEV && !SCRIPT_URL) {
    console.info('[DEV MOCK] Resuming session (DEV mode only).');
    return { ok: true };
  }

  return await postToScriptWithRetry<ResumeResponse>(
    {
      action: 'resume',
      id: id.trim(),
      token,
    },
    2, // C3: Never add retries to resume beyond 2
    onStatusUpdate
  );
}

/**
 * Submit exam answers with automatic retry and full-jitter exponential backoff on transient failures.
 */
export async function submitExamAnswers(
  session: StudentSession,
  mcqAnswers: McqAnswers,
  codeAnswers: CodeAnswers,
  maxRetries: number = 6,
  onStatusUpdate?: (status: string) => void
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

  return await postToScriptWithRetry<ExamResultResponse>(
    {
      action: 'submit',
      name: session.name.trim(),
      id: session.id.trim(),
      token: session.token,
      mcqAnswers,
      codeAnswers,
    },
    maxRetries,
    onStatusUpdate
  );
}
