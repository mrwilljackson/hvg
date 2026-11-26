import type { Template } from 'sanity';

const TYPES = ['faq', 'testimonial', 'post'] as const;
const LANGS = ['en', 'fr'] as const;
const LABELS = { faq: 'FAQ', testimonial: 'Testimonial', post: 'Blog post' } as const;

/** One template per language, so a new document starts in the language of the list it was made from. */
export const languageTemplates: Template[] = TYPES.flatMap((type) =>
  LANGS.map((lang) => ({
    id: `${type}-${lang}`,
    title: `${LABELS[type]} (${lang === 'en' ? 'English' : 'French'})`,
    schemaType: type,
    value: { language: lang },
  })),
);

/** Replace the built-in templates of the language-bearing types; keep every other type's (fabric) so its list can still create. */
export const getTemplates = (prev: Template[] = []): Template[] => [
  ...prev.filter((t) => !(TYPES as readonly string[]).includes(t.schemaType)),
  ...languageTemplates,
];
