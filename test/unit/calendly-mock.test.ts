// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { renderCalendlyMock } from '../../src/scripts/calendly-mock';
import { initBookACall } from '../../src/scripts/book-a-call';

const TODAY = new Date(2026, 10, 24); // Tue 24 November 2026

function mockIn(title = 'Discovery call') {
  const box = document.createElement('div');
  document.body.replaceChildren(box);
  renderCalendlyMock(box, { title, today: TODAY });
  return box;
}

describe('Calendly stand-in mockup', () => {
  it('labels itself as a preview', () => {
    expect(mockIn().textContent).toMatch(/preview/i);
  });

  it('shows the chosen option as the event title', () => {
    expect(mockIn('Coaching').querySelector('[data-mock-title]')!.textContent).toBe('Coaching');
  });

  it('shows the current month with future weekdays available', () => {
    const box = mockIn();
    expect(box.querySelector('[data-mock-month]')!.textContent).toBe('November 2026');
    const available = [...box.querySelectorAll<HTMLButtonElement>('[data-mock-day]:not([disabled])')].map((b) => b.textContent);
    expect(available).toEqual(['25', '26', '27', '30']);
  });

  it('shows time slots after a date is chosen', () => {
    const box = mockIn();
    expect(box.querySelectorAll('[data-mock-time]')).toHaveLength(0);
    box.querySelector<HTMLButtonElement>('[data-mock-day="25"]')!.click();
    expect(box.querySelector('[data-mock-date-label]')!.textContent).toBe('Wednesday, 25 November');
    expect(box.querySelectorAll('[data-mock-time]').length).toBeGreaterThan(0);
  });

  it('offers a Next button once a time is chosen', () => {
    const box = mockIn();
    box.querySelector<HTMLButtonElement>('[data-mock-day="25"]')!.click();
    const time = box.querySelector<HTMLButtonElement>('[data-mock-time]')!;
    time.click();
    expect(box.querySelector('[data-mock-next]')).not.toBeNull();
  });

  it('moves to the next month', () => {
    const box = mockIn();
    box.querySelector<HTMLButtonElement>('[data-mock-nextmonth]')!.click();
    expect(box.querySelector('[data-mock-month]')!.textContent).toBe('December 2026');
  });
});

describe('book a call with the mockup switched on', () => {
  it('shows the mockup instead of the fallback when an option has no Calendly link', () => {
    document.body.innerHTML = `
      <div data-booking data-mock="true">
        <div role="radiogroup">
          <button type="button" role="radio" aria-checked="false" data-option="discovery" data-url=""><span class="option__label">Discovery call</span></button>
        </div>
        <div data-embed hidden></div>
        <p data-fallback>Online booking is opening soon.</p>
      </div>`;
    const root = document.querySelector<HTMLElement>('[data-booking]')!;
    const embed = vi.fn();
    initBookACall(root, '', embed);
    expect(embed).not.toHaveBeenCalled();
    expect(root.querySelector<HTMLElement>('[data-fallback]')!.hidden).toBe(true);
    expect(root.querySelector<HTMLElement>('[data-embed]')!.hidden).toBe(false);
    expect(root.querySelector('[data-mock-title]')!.textContent).toBe('Discovery call');
  });
});
