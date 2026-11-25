/** Main menu. Fixed by the design; not editable content. */
export const NAV = [
  { key: 'story', label: 'my story', href: '/story' },
  { key: 'coaching', label: 'coaching', href: '/coaching' },
  { key: 'faq', label: 'faq', href: '/faq' },
  { key: 'reviews', label: 'reviews', href: '/reviews' },
  { key: 'consulting', label: 'consulting', href: '/consulting' },
  { key: 'facilitation', label: 'facilitation', href: '/facilitation' },
  { key: 'blog', label: 'blog', href: '/blog' },
  { key: 'book-a-call', label: 'book a call', href: '/book-a-call' },
] as const;

export type NavKey = (typeof NAV)[number]['key'];
