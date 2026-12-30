// Builds the game as plain files for the desktop app (into out/).
// `--dev` starts the dev server instead. Works on Windows, macOS and Linux.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const env = { ...process.env, NEXT_PUBLIC_DESKTOP: '1' };
const run = (command) => execSync(command, { stdio: 'inherit', env });

if (process.argv.includes('--dev')) {
  run('npx next dev');
} else {
  run('npm run compress-images');
  run('npx next build');
  console.log(`Dropped ${trim('out')} MB of PNGs that have a WebP copy`);
}

/** Every webview we target reads WebP, so the PNG originals are dead weight */
function trim(dir) {
  let bytes = 0;
  const walk = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (file.endsWith('.png') && existsSync(file.replace(/\.png$/, '.webp'))) {
        bytes += statSync(file).size;
        rmSync(file);
      }
    }
  };
  walk(path.join(dir, 'assets'));
  return Math.round(bytes / 1e6);
}
