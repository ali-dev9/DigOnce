import { mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const temp = resolve('.runtime/temp');
mkdirSync(temp, { recursive: true });
const result = spawnSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, TMP: temp, TEMP: temp, TMPDIR: temp, WRANGLER_SEND_METRICS: 'false',
    WRANGLER_LOG_PATH: resolve('.runtime/wrangler.log') },
});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;

