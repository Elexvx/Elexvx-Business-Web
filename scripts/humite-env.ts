import { spawnSync } from 'node:child_process';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { isHumitePublicBuild } from './humite-export.mjs';

const HUMITE_CONDITION = '--conditions=humite-release';
const REEXEC_GUARD_ENV = 'ELEXVX_HUMITE_ENV_BOOTSTRAPPED';

const hasConditionFlag = (nodeOptions = '') => nodeOptions.split(/\s+/).filter(Boolean).includes(HUMITE_CONDITION);

export const hasHumiteCondition = (nodeOptions?: string) =>
  nodeOptions !== undefined
    ? hasConditionFlag(nodeOptions)
    : process.execArgv.includes(HUMITE_CONDITION) || hasConditionFlag(process.env.NODE_OPTIONS);

export async function resolveHumiteEnv(baseEnv: Partial<NodeJS.ProcessEnv> = process.env): Promise<{
  humitePublished: boolean;
  env: NodeJS.ProcessEnv;
}> {
  const humitePublished = isHumitePublicBuild(baseEnv);
  const env = {
    ...baseEnv,
    NEXT_PUBLIC_HUMITE_PUBLISHED: String(humitePublished),
  } as NodeJS.ProcessEnv;

  if (humitePublished) {
    await Promise.all([access('release-assets/humite-content.ts'), access('release-assets/humite')]).catch(() => {
      throw new Error(
        'The launch time has arrived. The Humite release source and assets are required to build the site.'
      );
    });
    if (!hasConditionFlag(env.NODE_OPTIONS)) {
      env.NODE_OPTIONS = [env.NODE_OPTIONS, HUMITE_CONDITION].filter(Boolean).join(' ');
    }
  }

  return { humitePublished, env };
}

export async function ensureHumiteCliEnv(scriptUrl: string): Promise<void> {
  const { humitePublished, env } = await resolveHumiteEnv();
  const needsCondition = humitePublished && !hasHumiteCondition();
  const needsEnvFlag = process.env.NEXT_PUBLIC_HUMITE_PUBLISHED !== String(humitePublished);

  if ((!needsCondition && !needsEnvFlag) || process.env[REEXEC_GUARD_ENV] === '1') {
    return;
  }

  const result = spawnSync(
    process.execPath,
    [...process.execArgv, fileURLToPath(scriptUrl), ...process.argv.slice(2)],
    {
      env: { ...env, [REEXEC_GUARD_ENV]: '1' },
      stdio: 'inherit',
    }
  );
  if (result.error) throw result.error;
  process.exit(result.status ?? 1);
}
