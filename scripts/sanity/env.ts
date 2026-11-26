import { existsSync } from 'node:fs';

/** Reads site/.env (when there is one) and returns the named variables, or exits naming the first one missing. */
export function readEnv<const R extends string, const O extends string = never>(required: readonly R[], optional: readonly O[] = []) {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const out: Record<string, string | undefined> = {};
  for (const name of required) {
    const value = process.env[name]?.trim();
    if (!value) {
      console.error(`Missing ${name}. Set it in site/.env (see .env.example) and run again from the site folder.`);
      process.exit(1);
    }
    out[name] = value;
  }
  for (const name of optional) out[name] = process.env[name]?.trim() || undefined;
  return out as Record<R, string> & Record<O, string | undefined>;
}
