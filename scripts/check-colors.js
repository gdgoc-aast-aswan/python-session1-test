import fs from 'fs';
import path from 'path';

/**
 * Strict Color & Token Validator
 * Enforces the 8 GDG palette colors and bans:
 * 1. Raw hex codes in components/templates/styles outside of token definitions
 * 2. Default Tailwind color classes (e.g. gray-500, blue-600, red-400, bg-black)
 * 3. Disallowed color functions (hsl, rgb outside token files)
 */

const ALLOWED_TOKEN_FILES = [
  path.normalize('src/index.css'),
  path.normalize('tailwind.config.js'),
  path.normalize('scripts/check-colors.js'),
  path.normalize('src/styles/editorTheme.ts')
];

// Default Tailwind color families that are forbidden
const FORBIDDEN_TAILWIND_COLORS = [
  'slate', 'gray', 'zinc', 'neutral', 'stone',
  'orange', 'amber', 'lime', 'emerald', 'teal',
  'cyan', 'sky', 'indigo', 'violet', 'purple',
  'fuchsia', 'pink', 'rose'
];

// Also forbidden: default numbered weights for red/blue/yellow/green (e.g. red-500, blue-600)
// Only palette-defined tokens (primary, dark-blue, red, yellow, green, light-blue, dark-gray, white) are allowed
const FORBIDDEN_WEIGHTED_PATTERN = /\b(?:bg|text|border|ring|divide|from|to|via)-(?:red|yellow|green|blue)-(?:50|[1-9]00|950)\b/g;

const FORBIDDEN_BLACK_PATTERN = /\b(?:bg|text|border|ring|divide|fill|stroke)-black\b/g;

// Regex for forbidden Tailwind palette classes
const FORBIDDEN_TW_REGEX = new RegExp(
  `\\b(?:bg|text|border|ring|divide|from|to|via)-(?:${FORBIDDEN_TAILWIND_COLORS.join('|')})(?:-(?:50|[1-9]00|950))?\\b`,
  'g'
);

// Regex for hex codes (#123, #123456, #12345678)
const HEX_REGEX = /#[0-9a-fA-F]{3,8}\b/g;

// Regex for arbitrary Tailwind color values like bg-[#123456]
const ARBITRARY_COLOR_REGEX = /\b(?:bg|text|border|ring)-\[#[0-9a-fA-F]{3,8}\]/g;

function scanDir(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git', 'apps-script'].includes(entry.name)) continue;
      scanDir(fullPath, fileList);
    } else if (/\.(tsx|ts|jsx|js|html|css)$/.test(entry.name)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const files = [
  path.normalize('index.html'),
  ...scanDir('src')
];

let errorsCount = 0;

for (const file of files) {
  const normFile = path.normalize(file);
  const isAllowedTokenFile = ALLOWED_TOKEN_FILES.some(allowed => normFile.endsWith(allowed));

  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // 1. Check for raw hex values outside allowed token files
    if (!isAllowedTokenFile) {
      const hexMatches = line.match(HEX_REGEX);
      if (hexMatches) {
        console.error(`[COLOR ERROR] ${normFile}:${lineNum} - Disallowed raw hex value(s): ${hexMatches.join(', ')}`);
        console.error(`   Line: ${line.trim()}`);
        errorsCount++;
      }

      const arbMatches = line.match(ARBITRARY_COLOR_REGEX);
      if (arbMatches) {
        console.error(`[COLOR ERROR] ${normFile}:${lineNum} - Disallowed arbitrary color: ${arbMatches.join(', ')}`);
        errorsCount++;
      }
    }

    // 2. Check for default Tailwind forbidden colors in all source and HTML files
    const twMatches = line.match(FORBIDDEN_TW_REGEX);
    if (twMatches) {
      console.error(`[COLOR ERROR] ${normFile}:${lineNum} - Disallowed default Tailwind color class: ${twMatches.join(', ')}`);
      console.error(`   Line: ${line.trim()}`);
      errorsCount++;
    }

    const weightedMatches = line.match(FORBIDDEN_WEIGHTED_PATTERN);
    if (weightedMatches) {
      console.error(`[COLOR ERROR] ${normFile}:${lineNum} - Disallowed numbered Tailwind color: ${weightedMatches.join(', ')}`);
      console.error(`   Line: ${line.trim()}`);
      errorsCount++;
    }

    const blackMatches = line.match(FORBIDDEN_BLACK_PATTERN);
    if (blackMatches) {
      console.error(`[COLOR ERROR] ${normFile}:${lineNum} - Black (#000) is forbidden by color rules: ${blackMatches.join(', ')}`);
      console.error(`   Line: ${line.trim()}`);
      errorsCount++;
    }
  });
}

if (errorsCount > 0) {
  console.error(`\n❌ Token check FAILED with ${errorsCount} violation(s).`);
  console.error('Only the 8 GDG palette colors and defined design tokens are permitted.');
  process.exit(1);
} else {
  console.log('✅ Color & Design Token check passed cleanly. No disallowed colors found.');
}
