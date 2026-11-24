import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const dist = join(process.cwd(), 'dist');
export const distPath = (...p: string[]) => join(dist, ...p);
export const page = (route: string) => {
  const file = route === '/' ? distPath('index.html') : distPath(route.replace(/^\//, ''), 'index.html');
  return readFileSync(file, 'utf8');
};
export const exists = (...p: string[]) => existsSync(distPath(...p));
