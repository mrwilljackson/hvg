// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { initMenu } from '../../src/scripts/menu';

function setup() {
  document.body.innerHTML = `
    <header class="site-header">
      <button type="button" data-menu-toggle aria-expanded="false" aria-controls="site-nav">Menu</button>
      <nav id="site-nav" data-menu><a href="/story">story</a></nav>
    </header>`;
  const root = document.querySelector<HTMLElement>('.site-header')!;
  initMenu(root);
  return {
    root,
    toggle: root.querySelector<HTMLButtonElement>('[data-menu-toggle]')!,
  };
}

describe('mobile menu', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('opens when the menu button is clicked', () => {
    const { root, toggle } = setup();
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(root.hasAttribute('data-menu-open')).toBe(true);
  });

  it('closes on a second click', () => {
    const { root, toggle } = setup();
    toggle.click();
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(root.hasAttribute('data-menu-open')).toBe(false);
  });

  it('closes on Escape and returns focus to the menu button', () => {
    const { root, toggle } = setup();
    toggle.click();
    root.querySelector('a')!.focus();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });
});
