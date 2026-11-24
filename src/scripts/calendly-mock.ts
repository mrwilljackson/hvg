/**
 * Stand-in for the Calendly calendar, shown only in local and preview builds
 * while Hannah's Calendly links aren't set. Roughly the shape of Calendly's
 * inline widget (event details, month grid, time slots) so the layout can be
 * judged. It books nothing.
 */

export interface MockOptions {
  title: string;
  /** Defaults to now; injectable for tests */
  today?: Date;
  duration?: string;
}

const TIMES = ['09:00', '10:30', '13:00', '14:30', '16:00'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text?: string) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderCalendlyMock(container: HTMLElement, { title, today = new Date(), duration = '30 min' }: MockOptions): void {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let month = new Date(start.getFullYear(), start.getMonth(), 1);

  const root = el('div', { class: 'cal-mock', 'data-calendly-mock': '' });
  const banner = el('p', { class: 'cal-mock__banner' }, 'Preview only: Hannah’s Calendly booking calendar will appear here.');

  const details = el('div', { class: 'cal-mock__details' });
  details.append(
    el('p', { class: 'cal-mock__host' }, 'Hannah Gibbin'),
    el('h3', { class: 'cal-mock__title', 'data-mock-title': '' }, title),
    el('p', { class: 'cal-mock__meta' }, `◷ ${duration}`),
    el('p', { class: 'cal-mock__meta' }, '▭ Video call details provided on confirmation'),
  );

  const picker = el('div', { class: 'cal-mock__picker' });
  const times = el('div', { class: 'cal-mock__times' });
  root.append(banner, details, picker, times);
  container.replaceChildren(root);

  const renderTimes = (date: Date) => {
    const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
    const monthName = date.toLocaleDateString('en-GB', { month: 'long' });
    const label = `${weekday}, ${date.getDate()} ${monthName}`;
    times.replaceChildren(el('p', { class: 'cal-mock__date', 'data-mock-date-label': '' }, label));
    for (const t of TIMES) {
      const row = el('div', { class: 'cal-mock__slot' });
      const btn = el('button', { type: 'button', class: 'cal-mock__time', 'data-mock-time': t }, t);
      btn.addEventListener('click', () => {
        times.querySelectorAll('.cal-mock__slot').forEach((r) => r.classList.remove('is-picked'));
        times.querySelectorAll('[data-mock-next]').forEach((n) => n.remove());
        row.classList.add('is-picked');
        row.append(el('button', { type: 'button', class: 'cal-mock__next', 'data-mock-next': '' }, 'Next'));
      });
      row.append(btn);
      times.append(row);
    }
    times.classList.add('is-open');
  };

  const renderMonth = () => {
    const heading = el('div', { class: 'cal-mock__month-row' });
    const prev = el('button', { type: 'button', class: 'cal-mock__nav', 'aria-label': 'Previous month', 'data-mock-prevmonth': '' }, '‹');
    const next = el('button', { type: 'button', class: 'cal-mock__nav', 'aria-label': 'Next month', 'data-mock-nextmonth': '' }, '›');
    const name = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    prev.toggleAttribute('disabled', month <= new Date(start.getFullYear(), start.getMonth(), 1));
    prev.addEventListener('click', () => {
      month = new Date(month.getFullYear(), month.getMonth() - 1, 1);
      renderMonth();
    });
    next.addEventListener('click', () => {
      month = new Date(month.getFullYear(), month.getMonth() + 1, 1);
      renderMonth();
    });
    heading.append(prev, el('span', { 'data-mock-month': '' }, name), next);

    const grid = el('div', { class: 'cal-mock__grid' });
    for (const d of WEEKDAYS) grid.append(el('span', { class: 'cal-mock__wd' }, d));
    const offset = (month.getDay() + 6) % 7; // Monday first
    for (let i = 0; i < offset; i++) grid.append(el('span'));
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (let day = 1; day <= days; day++) {
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      const weekday = date.getDay();
      const available = date > start && weekday !== 0 && weekday !== 6;
      const btn = el('button', { type: 'button', class: 'cal-mock__day', 'data-mock-day': String(day) }, String(day));
      if (!available) btn.setAttribute('disabled', '');
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.cal-mock__day').forEach((b) => b.classList.remove('is-picked'));
        btn.classList.add('is-picked');
        renderTimes(date);
      });
      grid.append(btn);
    }

    picker.replaceChildren(
      el('h4', { class: 'cal-mock__heading' }, 'Select a date & time'),
      heading,
      grid,
      el('p', { class: 'cal-mock__tz' }, 'Time zone: Greenwich Mean Time (GMT)'),
    );
  };

  renderMonth();
}
