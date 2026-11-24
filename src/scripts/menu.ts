/** Mobile menu: the toggle opens and closes the nav; Escape closes it. */
export function initMenu(root: HTMLElement): void {
  const toggle = root.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!toggle) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    root.toggleAttribute('data-menu-open', open);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.hasAttribute('data-menu-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}
