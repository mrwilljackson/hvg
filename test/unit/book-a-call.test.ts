// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { initBookACall } from '../../src/scripts/book-a-call';

const URLS: Record<string, string> = {
  coaching: 'https://calendly.com/x/coaching',
  discovery: 'https://calendly.com/x/discovery',
  facilitation: 'https://calendly.com/x/facilitation',
  consulting: '',
};

function mount() {
  document.body.innerHTML = `
    <div data-booking>
      <div role="radiogroup">
        ${Object.entries(URLS)
          .map(([o, u]) => `<button type="button" role="radio" aria-checked="false" data-option="${o}" data-url="${u}">${o}</button>`)
          .join('')}
      </div>
      <div data-embed></div>
      <p data-fallback hidden>Online booking is opening soon.</p>
    </div>`;
  return document.querySelector<HTMLElement>('[data-booking]')!;
}
const checked = (root: HTMLElement) =>
  [...root.querySelectorAll('[role="radio"]')].filter((r) => r.getAttribute('aria-checked') === 'true').map((r) => (r as HTMLElement).dataset.option);

describe('book a call', () => {
  it('preselects the option named in the link', () => {
    const root = mount();
    const embed = vi.fn();
    initBookACall(root, '?type=coaching', embed);
    expect(checked(root)).toEqual(['coaching']);
    expect(embed).toHaveBeenCalledWith(URLS.coaching, root.querySelector('[data-embed]'));
  });

  it('selects Discovery call when no option is given', () => {
    const root = mount();
    initBookACall(root, '', vi.fn());
    expect(checked(root)).toEqual(['discovery']);
  });

  it('selects Discovery call for an unknown option', () => {
    const root = mount();
    initBookACall(root, '?type=nope', vi.fn());
    expect(checked(root)).toEqual(['discovery']);
  });

  it('switches the calendar when another card is clicked', () => {
    const root = mount();
    const embed = vi.fn();
    initBookACall(root, '', embed);
    root.querySelector<HTMLElement>('[data-option="facilitation"]')!.click();
    expect(checked(root)).toEqual(['facilitation']);
    expect(embed).toHaveBeenLastCalledWith(URLS.facilitation, root.querySelector('[data-embed]'));
  });

  it('shows the fallback message instead of a calendar when the link is missing', () => {
    const root = mount();
    const embed = vi.fn();
    initBookACall(root, '?type=consulting', embed);
    expect(embed).not.toHaveBeenCalled();
    expect(root.querySelector<HTMLElement>('[data-fallback]')!.hidden).toBe(false);
  });

  it('hides the fallback again when a card with a link is chosen', () => {
    const root = mount();
    initBookACall(root, '?type=consulting', vi.fn());
    root.querySelector<HTMLElement>('[data-option="coaching"]')!.click();
    expect(root.querySelector<HTMLElement>('[data-fallback]')!.hidden).toBe(true);
  });

  it('moves the selection with the arrow keys', () => {
    const root = mount();
    initBookACall(root, '?type=coaching', vi.fn());
    root.querySelector('[data-option="coaching"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(checked(root)).toEqual(['discovery']);
    expect(document.activeElement).toBe(root.querySelector('[data-option="discovery"]'));
  });
});

import { createCalendlyEmbed } from '../../src/scripts/book-a-call';

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('Calendly embed', () => {
  it('only shows the most recently chosen calendar when cards change while loading', async () => {
    const load = deferred();
    const init = vi.fn();
    (window as any).Calendly = { initInlineWidget: init };
    const embed = createCalendlyEmbed(() => load.promise);
    const box = document.createElement('div');
    embed('https://calendly.com/x/coaching', box);
    embed('https://calendly.com/x/discovery', box);
    load.resolve();
    await flush();
    expect(init).toHaveBeenCalledTimes(1);
    expect(init).toHaveBeenCalledWith({ url: 'https://calendly.com/x/discovery', parentElement: box });
  });

  it('shows a link to Calendly when the widget is unavailable after loading', async () => {
    delete (window as any).Calendly;
    const embed = createCalendlyEmbed(() => Promise.resolve());
    const box = document.createElement('div');
    embed('https://calendly.com/x/coaching', box);
    await flush();
    expect(box.querySelector('a')?.getAttribute('href')).toBe('https://calendly.com/x/coaching');
  });

  it('shows a link to Calendly when the script fails to load', async () => {
    const embed = createCalendlyEmbed(() => Promise.reject(new Error('blocked')));
    const box = document.createElement('div');
    embed('https://calendly.com/x/coaching', box);
    await flush();
    expect(box.querySelector('a')?.getAttribute('href')).toBe('https://calendly.com/x/coaching');
  });
});
