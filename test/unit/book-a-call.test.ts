// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { initBookACall } from '../../src/scripts/book-a-call';

const URLS: Record<string, string> = {
  coaching: 'https://cal.com/x/coaching',
  discovery: 'https://cal.com/x/discovery',
  facilitation: 'https://cal.com/x/facilitation',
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

import { createCalEmbed } from '../../src/scripts/book-a-call';

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}
const flush = () => new Promise((r) => setTimeout(r, 0));
const inlineCalls = (cal: ReturnType<typeof vi.fn>) => cal.mock.calls.filter((c) => c[0] === 'inline');

describe('Cal.com embed', () => {
  it('shows the calendar inline for the event in the link', async () => {
    const cal = vi.fn();
    (window as any).Cal = cal;
    const embed = createCalEmbed(() => Promise.resolve());
    const box = document.createElement('div');
    embed('https://cal.com/hannah/discovery', box);
    await flush();
    const [[, options]] = inlineCalls(cal);
    expect(options.calLink).toBe('hannah/discovery');
    expect(options.elementOrSelector).toBe(box.firstElementChild);
    expect(options.config).toMatchObject({ layout: 'month_view' });
  });

  it('sets up Cal.com once, in the site teal, however many calendars are shown', async () => {
    const cal = vi.fn();
    (window as any).Cal = cal;
    const embed = createCalEmbed(() => Promise.resolve());
    const box = document.createElement('div');
    embed('https://cal.com/hannah/coaching', box);
    await flush();
    embed('https://cal.com/hannah/discovery', box);
    await flush();
    expect(cal.mock.calls.filter((c) => c[0] === 'init')).toHaveLength(1);
    const ui = cal.mock.calls.filter((c) => c[0] === 'ui');
    expect(ui).toHaveLength(1);
    expect(ui[0][1]).toMatchObject({ theme: 'light', cssVarsPerTheme: { light: { 'cal-brand': '#01b5b8' } } });
    expect(inlineCalls(cal)).toHaveLength(2);
  });

  it('replaces the previous calendar rather than adding a second one', async () => {
    (window as any).Cal = vi.fn();
    const embed = createCalEmbed(() => Promise.resolve());
    const box = document.createElement('div');
    embed('https://cal.com/hannah/coaching', box);
    await flush();
    embed('https://cal.com/hannah/discovery', box);
    await flush();
    expect(box.children).toHaveLength(1);
  });

  it('only shows the most recently chosen calendar when cards change while loading', async () => {
    const load = deferred();
    const cal = vi.fn();
    (window as any).Cal = cal;
    const embed = createCalEmbed(() => load.promise);
    const box = document.createElement('div');
    embed('https://cal.com/hannah/coaching', box);
    embed('https://cal.com/hannah/discovery', box);
    load.resolve();
    await flush();
    expect(inlineCalls(cal).map((c) => c[1].calLink)).toEqual(['hannah/discovery']);
  });

  it('shows a link to the booking page when the script fails to load', async () => {
    const embed = createCalEmbed(() => Promise.reject(new Error('blocked')));
    const box = document.createElement('div');
    embed('https://cal.com/hannah/coaching', box);
    await flush();
    expect(box.querySelector('a')?.getAttribute('href')).toBe('https://cal.com/hannah/coaching');
    expect(box.textContent).toContain('Open it on Cal.com');
  });

  it('shows a link, without loading Cal.com, when the link is not a Cal.com one', async () => {
    const load = vi.fn(() => Promise.resolve());
    const embed = createCalEmbed(load);
    const box = document.createElement('div');
    embed('https://calendly.com/hannah/coaching', box);
    await flush();
    expect(load).not.toHaveBeenCalled();
    expect(box.querySelector('a')?.getAttribute('href')).toBe('https://calendly.com/hannah/coaching');
  });
});
