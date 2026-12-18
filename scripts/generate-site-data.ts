import { spawnSync } from 'node:child_process';
import { resolveHumiteEnv } from './humite-env';

const { env } = await resolveHumiteEnv();

const run = (command: string, ...args: string[]) => {
  const result = spawnSync(command, args, { env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

const runTsx = (scriptPath: string) => run(process.execPath, '--import', 'tsx', scriptPath);

run(process.execPath, 'scripts/sync-design.mjs');
runTsx('scripts/generate-service-navigation.ts');
runTsx('scripts/generate-navigation.ts');
runTsx('scripts/generate-home.tsx');
runTsx('scripts/generate-search-index.ts');
