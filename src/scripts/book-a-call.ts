import { calLinkFrom, parseBookingType } from '../lib/booking';
import { renderBookingMock } from './booking-mock';

export type Embed = (url: string, container: HTMLElement) => void;

/**
 * Booking box: four radio cards. Selecting one shows that option's Cal.com
 * calendar, or the fallback message when no booking link is set yet. With
 * data-mock="true" on the root (local and preview builds only), a missing
 * link shows a stand-in calendar instead of the fallback.
 */
export function initBookACall(root: HTMLElement, search: string, embed: Embed): void {
  const radios = [...root.querySelectorAll<HTMLElement>('[role="radio"]')];
  const container = root.querySelector<HTMLElement>('[data-embed]');
  const fallback = root.querySelector<HTMLElement>('[data-fallback]');
  // French page, option without its own French calendar: say the calendar is in English
  const englishNote = root.querySelector<HTMLElement>('[data-english-note]');
  if (!radios.length || !container) return;

  const select = (radio: HTMLElement, focus = false) => {
    for (const r of radios) {
      const on = r === radio;
      r.setAttribute('aria-checked', String(on));
      r.tabIndex = on ? 0 : -1;
    }
    if (focus) radio.focus();
    const url = radio.dataset.url?.trim() ?? '';
    const mock = !url && root.dataset.mock === 'true';
    container.replaceChildren();
    container.hidden = !url && !mock;
    if (fallback) fallback.hidden = Boolean(url) || mock;
    if (englishNote) englishNote.hidden = !(url && radio.dataset.english === 'true');
    if (url) embed(url, container);
    else if (mock) {
      const title = radio.querySelector('.option__label')?.textContent?.trim() || radio.textContent?.trim() || '';
      renderBookingMock(container, { title });
    }
  };

  for (const radio of radios) {
    radio.addEventListener('click', () => select(radio));
    radio.addEventListener('keydown', (event) => {
      const i = radios.indexOf(radio);
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      select(radios[(i + step + radios.length) % radios.length], true);
    });
  }

  const wanted = parseBookingType(search);
  select(radios.find((r) => r.dataset.option === wanted) ?? radios[0]);
  if (new URLSearchParams(search).has('type')) root.scrollIntoView?.({ block: 'start' });
}

type CalApi = ((...args: unknown[]) => void) & { q?: unknown[][]; ns?: Record<string, unknown>; loaded?: boolean };

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

/** The site teal, so the calendar's buttons and selected day match the page. */
const BRAND = '#01b5b8';

/**
 * Loads Cal.com's embed script. Calls made before it arrives wait in Cal.q,
 * as in Cal.com's own snippet; the script then works through them.
 */
const loadCalScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (!window.Cal) {
      const cal: CalApi = (...args: unknown[]) => cal.q!.push(args);
      cal.q = [];
      cal.ns = {};
      cal.loaded = true;
      window.Cal = cal;
    }
    const script = document.createElement('script');
    script.src = 'https://app.cal.com/embed/embed.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Cal.com failed to load'));
    document.head.append(script);
  });

/** A link to open the booking page on Cal.com, for when the calendar can't be shown. */
function showBookingLink(url: string, container: HTMLElement): void {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = url;
  // The wording comes from the booking box, so it follows the page language
  const words = container.closest<HTMLElement>('[data-booking]')?.dataset;
  a.textContent = words?.failedLink ?? 'Open it on Cal.com';
  p.append(`${words?.failedMessage ?? "The booking calendar didn't load."} `, a, '.');
  container.replaceChildren(p);
}

/**
 * Loads Cal.com's embed script once, sets it up in the site's colours, then
 * shows the chosen event's calendar inline. If the visitor picks another card
 * while the script is loading, only the latest choice is shown. A link that
 * isn't a Cal.com one, or a script that won't load, shows a plain link instead.
 */
export function createCalEmbed(load: () => Promise<void> = loadCalScript): Embed {
  let script: Promise<void> | undefined;
  let latest = 0;
  return (url, container) => {
    const request = ++latest;
    const calLink = calLinkFrom(url);
    if (!calLink) {
      showBookingLink(url, container);
      return;
    }
    if (!script) {
      script = load().then(() => {
        if (!window.Cal) throw new Error('Cal.com unavailable');
        window.Cal('init', { origin: 'https://app.cal.com' });
        window.Cal('ui', { theme: 'light', cssVarsPerTheme: { light: { 'cal-brand': BRAND } }, hideEventTypeDetails: false, layout: 'month_view' });
      });
    }
    script
      .then(() => {
        if (request !== latest) return;
        const target = document.createElement('div');
        target.className = 'booking__cal';
        container.replaceChildren(target);
        window.Cal!('inline', { elementOrSelector: target, calLink, config: { layout: 'month_view' } });
      })
      .catch(() => {
        if (request === latest) showBookingLink(url, container);
      });
  };
}

export const calEmbed: Embed = createCalEmbed();
