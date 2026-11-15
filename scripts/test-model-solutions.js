import fs from 'fs';
import path from 'path';
import { loadPyodide } from 'pyodide';

/**
 * Dev-only test script to verify all model solutions from AnswerKey.gs
 * run cleanly in Pyodide and produce exact expected outputs.
 * Not part of the production bundle.
 */

async function testModelSolutions() {
  const answerKeyPath = path.normalize('apps-script/AnswerKey.gs');
  if (!fs.existsSync(answerKeyPath)) {
    console.error(`Cannot find ${answerKeyPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(answerKeyPath, 'utf-8');
  const cleaned = raw
    .replace(/\/\/[^\n]*/g, '')
    .replace(/const\s+ANSWER_KEY\s*=\s*/, '')
    .replace(/;\s*$/, '')
    .trim();

  const key = JSON.parse(cleaned);
  console.log('📦 Loading Pyodide 0.26.4 runtime for model solutions verification...');
  const pyodide = await loadPyodide();
  console.log(`✅ Pyodide ${pyodide.version} initialized successfully.\n`);

  let allPassed = true;

  for (const [id, data] of Object.entries(key.code)) {
    const { solution, expectedOutput, sourceMustContain } = data;
    console.log(`--- Testing Coding Challenge ${id} ---`);

    // Check sourceMustContain
    if (sourceMustContain && Array.isArray(sourceMustContain)) {
      for (const requiredStr of sourceMustContain) {
        if (!solution.includes(requiredStr)) {
          console.error(`❌ Solution ${id} failed: missing required keyword "${requiredStr}"`);
          allPassed = false;
        }
      }
    }

    // Set up stdout redirection in fresh Python namespace
    const pythonRunner = `
import sys, io
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()

ns = {}
exec("""${solution.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}""", ns)

out = sys.stdout.getvalue()
err = sys.stderr.getvalue()
`;

    try {
      pyodide.runPython(pythonRunner);
      const stdout = pyodide.globals.get('out');
      const stderr = pyodide.globals.get('err');

      const trimmedActual = stdout ? stdout.trim().replace(/\r\n/g, '\n') : '';
      const trimmedExpected = expectedOutput.trim().replace(/\r\n/g, '\n');

      if (stderr && stderr.trim()) {
        console.error(`⚠️ Stderr for question ${id}:`, stderr);
      }

      if (trimmedActual === trimmedExpected) {
        console.log(`✅ Question ${id} PASSED (Output: "${trimmedActual}")`);
      } else {
        console.error(`❌ Question ${id} FAILED!`);
        console.error(`   Expected: "${trimmedExpected}"`);
        console.error(`   Actual:   "${trimmedActual}"`);
        allPassed = false;
      }
    } catch (e) {
      console.error(`❌ Question ${id} threw Python exception:`, e);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('\n🎉 ALL 5 MODEL SOLUTIONS VERIFIED SUCCESSFULLY IN PYODIDE!');
    process.exit(0);
  } else {
    console.error('\n❌ Model solution verification failed.');
    process.exit(1);
  }
}

testModelSolutions();
