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
