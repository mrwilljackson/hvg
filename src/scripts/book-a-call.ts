import { parseBookingType } from '../lib/booking';
import { renderCalendlyMock } from './calendly-mock';

export type Embed = (url: string, container: HTMLElement) => void;

/**
 * Booking box: four radio cards. Selecting one shows that option's Calendly
 * calendar, or the fallback message when no Calendly link is set yet. With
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
      renderCalendlyMock(container, { title });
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

declare global {
  interface Window {
    Calendly?: { initInlineWidget(options: { url: string; parentElement: HTMLElement }): void };
  }
}

const loadCalendlyScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Calendly failed to load'));
    document.head.append(script);
  });

/** A link to open the calendar on Calendly, for when the widget can't be shown. */
function showCalendlyLink(url: string, container: HTMLElement): void {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = url;
  // The wording comes from the booking box, so it follows the page language
  const words = container.closest<HTMLElement>('[data-booking]')?.dataset;
  a.textContent = words?.failedLink ?? 'Open it on Calendly';
  p.append(`${words?.failedMessage ?? "The booking calendar didn't load."} `, a, '.');
  container.replaceChildren(p);
}

/**
 * Loads Calendly's widget script once, then renders an inline calendar.
 * If the visitor picks another card while the script is loading, only the
 * latest choice is rendered.
 */
export function createCalendlyEmbed(load: () => Promise<void> = loadCalendlyScript): Embed {
  let script: Promise<void> | undefined;
  let latest = 0;
  return (url, container) => {
    const request = ++latest;
    script ??= load();
    script
      .then(() => {
        if (request !== latest) return;
        if (!window.Calendly) throw new Error('Calendly unavailable');
        window.Calendly.initInlineWidget({ url, parentElement: container });
      })
      .catch(() => {
        if (request === latest) showCalendlyLink(url, container);
      });
  };
}

export const calendlyEmbed: Embed = createCalendlyEmbed();
