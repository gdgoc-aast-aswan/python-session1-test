export type PyodideStatus = 'uninitialized' | 'loading' | 'ready' | 'error';

export interface CodeRunResult {
  stdout: string;
  error: string;
  timedOut: boolean;
}

type StatusListener = (status: PyodideStatus, error?: string) => void;

class PyodideService {
  private worker: Worker | null = null;
  private status: PyodideStatus = 'uninitialized';
  private errorMessage: string = '';
  private listeners: Set<StatusListener> = new Set();
  private pendingRuns: Map<
    string,
    {
      resolve: (res: CodeRunResult) => void;
      timer: ReturnType<typeof setTimeout>;
    }
  > = new Map();
  private readyResolvers: Array<() => void> = [];

  constructor() {
    // Service singleton
  }

  public getStatus(): PyodideStatus {
    return this.status;
  }

  public getErrorMessage(): string {
    return this.errorMessage;
  }

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status, this.errorMessage);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyStatus(status: PyodideStatus, error?: string) {
    this.status = status;
    this.errorMessage = error || '';
    this.listeners.forEach((l) => l(status, error));
  }

  /**
   * Start loading Pyodide in background as soon as student passes registration
   */
  public init(): void {
    if (this.status === 'loading' || this.status === 'ready') {
      return;
    }

    this.spawnWorker();
  }

  /**
   * Retry loading Pyodide if previously failed
   */
  public retry(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.spawnWorker();
  }

  private spawnWorker(): void {
    this.notifyStatus('loading');

    try {
      // Use relative path based on BASE_URL for GitHub Pages subpath compatibility
      const baseUrl = import.meta.env.BASE_URL || './';
      const cleanBase = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
      const workerUrl = new URL(`${cleanBase}pyodide-worker.js`, window.location.href).href;
      this.worker = new Worker(workerUrl);

      this.worker.onmessage = (e: MessageEvent) => {
        const { type, id, stdout, stderr, error, version } = e.data;

        if (type === 'READY') {
          console.info(`[Pyodide] Python runtime ready (v${version})`);
          this.notifyStatus('ready');
          this.readyResolvers.forEach((res) => res());
          this.readyResolvers = [];
          return;
        }

        if (type === 'INIT_ERROR') {
          console.error('[Pyodide] Failed to initialize worker:', error);
          this.notifyStatus('error', error);
          this.readyResolvers.forEach((res) => res());
          this.readyResolvers = [];
          return;
        }

        if (type === 'RESULT') {
          const pending = this.pendingRuns.get(id);
          if (pending) {
            clearTimeout(pending.timer);
            this.pendingRuns.delete(id);

            const formattedErr = this.formatErrorMessage(error, stderr);
            pending.resolve({
              stdout: stdout || '',
              error: formattedErr,
              timedOut: false,
            });
          }
        }
      };

      this.worker.onerror = (err: ErrorEvent) => {
        console.error('[Pyodide Worker Error]', err);
        this.notifyStatus('error', err.message || 'Worker network failure');
      };

      // Trigger Pyodide download & initialization in the worker
      this.worker.postMessage({ type: 'INIT' });
    } catch (err: any) {
      console.error('[Pyodide] Could not spawn worker:', err);
      this.notifyStatus('error', err.message || 'Worker spawn failed');
    }
  }

  private formatErrorMessage(rawTraceback: string, stderr: string): string {
    const combined = (rawTraceback || stderr || '').trim();
    if (!combined) return '';

    const lines = combined.split('\n');
    // The last line of a Python traceback contains the specific error (e.g. NameError, SyntaxError)
    const lastLine = lines[lines.length - 1].trim();

    // If the traceback is multi-line, put the clear error summary on top
    if (lines.length > 1 && lastLine) {
      return `❌ ${lastLine}\n\n${combined}`;
    }

    return combined;
  }

  /**
   * Wait up to timeoutMs for Pyodide worker to reach 'ready' status.
   * If uninitialized, triggers initialization.
   */
  public async waitForReady(timeoutMs: number = 60000): Promise<boolean> {
    if (this.status === 'ready') return true;
    if (this.status === 'uninitialized') {
      this.init();
    }
    if (this.status === 'error') return false;

    return new Promise<boolean>((resolve) => {
      let resolved = false;
      const timer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve(this.status === 'ready');
        }
      }, timeoutMs);

      const unsubscribe = this.subscribe((status) => {
        if (status === 'ready' || status === 'error') {
          if (!resolved) {
            resolved = true;
            clearTimeout(timer);
            unsubscribe();
            resolve(status === 'ready');
          }
        }
      });
    });
  }

  /**
   * Run Python code in worker with a strict 5-second timeout.
   * If exceeded, terminates worker, reports timeout error, and respawns a fresh worker.
   */
  public async runCode(code: string, timeoutMs: number = 5000): Promise<CodeRunResult> {
    if (this.status === 'uninitialized') {
      this.init();
    }

    if (this.status === 'loading') {
      // Wait for initialization or timeout
      await new Promise<void>((resolve) => {
        this.readyResolvers.push(resolve);
        setTimeout(resolve, 8000);
      });
    }

    if (this.status === 'error' || !this.worker) {
      return {
        stdout: '',
        error: 'PYODIDE_NOT_LOADED',
        timedOut: false,
      };
    }

    const runId = 'run_' + Math.random().toString(36).substring(2, 10);

    return new Promise<CodeRunResult>((resolve) => {
      // 5-second timeout safeguard for infinite loops
      const timer = setTimeout(() => {
        console.warn(`[Pyodide] Code execution timed out after ${timeoutMs}ms.`);
        this.pendingRuns.delete(runId);

        if (this.worker) {
          this.worker.terminate();
          this.worker = null;
        }

        // Resets and pre-warms a fresh worker in the background
        this.notifyStatus('uninitialized');
        this.init();

        resolve({
          stdout: '',
          error: 'Your code took too long (possible infinite loop). Execution timed out after 5 seconds.',
          timedOut: true,
        });
      }, timeoutMs);

      this.pendingRuns.set(runId, { resolve, timer });

      this.worker?.postMessage({
        type: 'RUN',
        id: runId,
        code,
      });
    });
  }
}

export const pyodideManager = new PyodideService();
