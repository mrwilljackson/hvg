import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const dist = join(process.cwd(), 'dist');
export const distPath = (...p: string[]) => join(dist, ...p);
export const page = (route: string) => {
  const file = route === '/' ? distPath('index.html') : distPath(route.replace(/^\//, ''), 'index.html');
  return readFileSync(file, 'utf8');
};
export const exists = (...p: string[]) => existsSync(distPath(...p));

/** Parse the random-testimonial pool embedded on a page (empty if none). */
export const embeddedPool = (html: string): { quote: string }[] => {
  const m = html.match(/data-random-testimonial[\s\S]*?<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]) : [];
};
export const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);

/** How many English quotes the other pages rotate through: every one not ticked for the home page. */
export async function otherPoolSize(): Promise<number> {
  const docs = (await import('../fixtures/content.json')).default as { _type: string; language?: string; homeFeature?: boolean }[];
  return docs.filter((d) => d._type === 'testimonial' && d.language === 'en' && !d.homeFeature).length;
}
