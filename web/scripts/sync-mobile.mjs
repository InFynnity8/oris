/**
 * Copies the mobile app's source (../src) into src/mobile so the web app runs the very same
 * screens, content and logic. React Native and Expo imports resolve to the browser stand-ins
 * in src/shims (see tsconfig.json "paths" and next.config.ts).
 *
 * Runs automatically before `dev` and `build`. Never edit src/mobile by hand: change ../src.
 */
import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, '..');
const from = join(web, '..', 'src');
const to = join(web, 'src', 'mobile');

if (!existsSync(from)) {
  if (existsSync(to)) {
    console.log('[sync-mobile] ../src not found; using the existing src/mobile copy.');
    process.exit(0);
  }
  console.error('[sync-mobile] ../src not found. Deploy the whole repository with Root Directory "web".');
  process.exit(1);
}

rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
let files = 0;
const skip = new Set(['__tests__']);
// Navigation layouts are native-only; the web shell (src/app) provides tabs, headers and routing.
const skipFiles = new Set(['_layout.tsx']);
cpSync(from, to, {
  recursive: true,
  filter: (src) => {
    const rel = relative(from, src);
    const parts = rel.split(/[\\/]/);
    if (parts.some((p) => skip.has(p))) return false;
    if (parts[0] === 'app' && skipFiles.has(parts[parts.length - 1])) return false;
    if (statSync(src).isFile()) files++;
    return true;
  },
});
// Web-specific versions of a few modules (reminders via Web Push, PDF via the print dialog)
// replace their mobile counterparts.
const overrides = join(web, 'src', 'overrides');
let replaced = 0;
if (existsSync(overrides)) {
  cpSync(overrides, to, { recursive: true, filter: (src) => (statSync(src).isFile() ? (replaced++, true) : true) });
}
writeFileSync(join(to, 'README.md'), '# Generated\n\nCopied from `../src` by `scripts/sync-mobile.mjs`. Edit the mobile source instead.\n');
console.log(`[sync-mobile] copied ${files} files from ../src, ${replaced} web overrides`);
