// Ensures src/data/lyrics.local.json exists (it is git-ignored: lyric text is third-party
// content and is NOT distributed with this repo). Falls back to placeholder text.
import { existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const local = join(dir, 'lyrics.local.json');
if (!existsSync(local)) {
  copyFileSync(join(dir, 'lyrics.local.example.json'), local);
  console.log('[lyrics] lyrics.local.json not found -> created from placeholder example. Fill in your own lyric text.');
}
