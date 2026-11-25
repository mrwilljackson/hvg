import { pickRandom } from '../lib/testimonials';

type Quote = { quote: string; name: string; role?: string | null; translated?: boolean };

/** Replace the server-rendered quote with a random one from the embedded pool. */
export function initRandomTestimonial(root: HTMLElement, rand: () => number = Math.random): void {
  const data = root.querySelector('script[type="application/json"]')?.textContent;
  if (!data) return;
  const pool = JSON.parse(data) as Quote[];
  if (pool.length < 2) return;
  const choice = pickRandom(pool, rand);
  if (!choice) return;
  const quote = root.querySelector('[data-quote]');
  const cite = root.querySelector('[data-cite]');
  if (quote) quote.textContent = `“${choice.quote}”`;
  if (cite) cite.textContent = choice.role ? `${choice.name}, ${choice.role}` : choice.name;
  const note = root.querySelector<HTMLElement>('[data-translated]');
  if (note) note.hidden = !choice.translated;
}
