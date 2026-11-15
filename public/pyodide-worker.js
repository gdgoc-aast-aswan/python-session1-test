/* eslint-disable no-restricted-globals */
/**
 * Pyodide Web Worker for Python Code Execution
 * Pinned exact version: Pyodide v0.26.4 from jsDelivr
 */

const PYODIDE_BASE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

let pyodideInstance = null;
let isInitializing = false;

async function initPyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (isInitializing) return;
  isInitializing = true;

  try {
    // Import exact pinned version
    importScripts(`${PYODIDE_BASE_URL}pyodide.js`);

    // eslint-disable-next-line no-undef
    pyodideInstance = await loadPyodide({
      indexURL: PYODIDE_BASE_URL,
    });

    // Configure friendly input() override
    const setupEnvironment = `
import builtins
def _no_input(*args, **kwargs):
    raise RuntimeError("input() is not supported in this exam environment. Assign test values directly to variables.")
builtins.input = _no_input
`;
    pyodideInstance.runPython(setupEnvironment);

    self.postMessage({ type: 'READY', version: pyodideInstance.version });
  } catch (err) {
    isInitializing = false;
    self.postMessage({
      type: 'INIT_ERROR',
      error: err && err.message ? err.message : String(err),
    });
  }
}

self.onmessage = async (e) => {
  const { type, id, code } = e.data;

  if (type === 'INIT') {
    await initPyodide();
    return;
  }

  if (type === 'RUN') {
    if (!pyodideInstance) {
      try {
        await initPyodide();
      } catch (err) {
        self.postMessage({
          type: 'RESULT',
          id,
          stdout: '',
          stderr: '',
          error: 'Python engine could not be initialized.',
        });
        return;
      }
    }

    try {
      pyodideInstance.globals.set('_user_code', code);

      // Execute inside a completely fresh namespace with isolated stdout/stderr capture
      const runnerScript = `
import sys, io, traceback
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
_traceback_str = ""

_ns = {}
try:
    exec(_user_code, _ns)
except Exception as e:
    _traceback_str = traceback.format_exc()
except SyntaxError as e:
    _traceback_str = traceback.format_exc()

_out = sys.stdout.getvalue()
_err = sys.stderr.getvalue()
`;
      pyodideInstance.runPython(runnerScript);

      const stdout = pyodideInstance.globals.get('_out') || '';
      const stderr = pyodideInstance.globals.get('_err') || '';
      const rawError = pyodideInstance.globals.get('_traceback_str') || '';

      self.postMessage({
        type: 'RESULT',
        id,
        stdout,
        stderr,
        error: rawError,
      });
    } catch (unhandledErr) {
      self.postMessage({
        type: 'RESULT',
        id,
        stdout: '',
        stderr: '',
        error: unhandledErr && unhandledErr.message ? unhandledErr.message : String(unhandledErr),
      });
    }
  }
};
