import fs from 'fs';
import path from 'path';

/**
 * Security & Anti-Leakage Validator
 * Verifies that NO answers, model solutions, or AnswerKey secrets
 * from apps-script/AnswerKey.gs leak into dist/ or the frontend build.
 */

const ANSWER_KEY_PATH = path.normalize('apps-script/AnswerKey.gs');
const DIST_PATH = path.normalize('dist');

if (!fs.existsSync(DIST_PATH)) {
  console.log('ℹ️ dist/ directory does not exist yet. Run this check after build.');
  process.exit(0);
}

if (!fs.existsSync(ANSWER_KEY_PATH)) {
  console.log(`⚠️  ${ANSWER_KEY_PATH} not found (CI environment detected, as apps-script/ is strictly git-ignored).`);
  console.log('Skipping answer key secret scanning in CI build. Full security check runs locally with AnswerKey.gs present.');
  process.exit(0);
}

const answerKeyContent = fs.readFileSync(ANSWER_KEY_PATH, 'utf-8');

// Parse ANSWER_KEY safely from the Apps Script file
const cleaned = answerKeyContent
  .replace(/\/\/[^\n]*/g, '')
  .replace(/const\s+ANSWER_KEY\s*=\s*/, '')
  .replace(/;\s*$/, '')
  .trim();

let answerKey;
try {
  answerKey = JSON.parse(cleaned);
} catch (e) {
  console.error('Failed to parse AnswerKey.gs in security check:', e);
  process.exit(1);
}

// Extract full model solutions
const solutions = Object.values(answerKey.code || {}).map((item) => item.solution.trim());

// Key tokens and model solutions that must NEVER appear in the production client bundle
const FORBIDDEN_STRINGS = [
  'ANSWER_KEY',
  'sourceMustContain',
  ...solutions,
];

function scanDist(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDist(fullPath, fileList);
    } else if (/\.(js|html|css|json|map)$/.test(entry.name)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const distFiles = scanDist(DIST_PATH);
let leakCount = 0;

for (const file of distFiles) {
  const content = fs.readFileSync(file, 'utf-8');

  for (const secret of FORBIDDEN_STRINGS) {
    if (content.includes(secret)) {
      console.error(`🚨 [CRITICAL SECURITY LEAK] File ${file} contains secret/solution:\n"${secret}"`);
      leakCount++;
    }
  }
}

if (leakCount > 0) {
  console.error(`\n❌ SECURITY CHECK FAILED: Found ${leakCount} secret leakage(s) in dist/!`);
  process.exit(1);
} else {
  console.log(`✅ Security check passed: 0 secret leaks found across ${distFiles.length} files in dist/.`);
}
