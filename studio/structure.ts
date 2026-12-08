import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import type { StructureResolver } from 'sanity/structure';
import { PAGE_TYPES, type PageKey } from './schemas/pages';

type Lang = 'en' | 'fr';

export type MenuItem =
  | { kind: 'document'; title: string; id: string; type: string }
  | { kind: 'list'; title: string; type: string; filter: string; params: { t: string }; template: string }
  | { kind: 'all'; title: string; type: string }
  | { kind: 'testimonials'; title: string; type: 'testimonial'; lang: Lang; template: string };
export type MenuGroup = { title: string; items: MenuItem[] };

const PAGES: [PageKey, string][] = [
  ['home', 'Home'],
  ['coaching', 'Coaching'],
  ['bookACall', 'Book a call'],
  ['story', 'Story'],
  ['faq', 'FAQ'],
  ['reviews', 'Reviews'],
  ['consulting', 'Consulting'],
  ['facilitation', 'Facilitation'],
  ['privacy', 'Privacy policy'],
  ['terms', 'Terms of use'],
  ['legal', 'Legal notice'],
];

const pages = (lang: Lang): MenuItem[] =>
  PAGES.map(([key, title]) => ({ kind: 'document', title, id: `page-${key}-${lang}`, type: PAGE_TYPES[key] }));

const list = (lang: Lang, title: string, type: string): MenuItem => ({
  kind: 'list',
  title,
  type,
  filter: `_type == $t && language == "${lang}"`,
  params: { t: type },
  template: `${type}-${lang}`,
});

const content = (lang: Lang): MenuItem[] => [
  list(lang, 'FAQs', 'faq'),
  { kind: 'testimonials', title: 'Reviews', type: 'testimonial', lang, template: `testimonial-${lang}` },
  list(lang, 'Blog posts', 'post'),
];

/**
 * Testimonials ("Reviews" in the Studio), split by where they show. The first three can be dragged into order;
 * the order is shared, and the Reviews page lists its quotes in it. New testimonials
 * are made in "All reviews", which starts them in the right language.
 */
export const testimonialViews = (lang: Lang) => {
  const inLang = `language == "${lang}"`;
  return [
    { id: 'reviews', title: 'On the reviews page', filter: `${inLang} && reviewsPage == true`, orderable: true },
    { id: 'home', title: 'On the home page', filter: `${inLang} && homeFeature == true`, orderable: true },
    { id: 'unassigned', title: 'Not on home or reviews', filter: `${inLang} && homeFeature != true && reviewsPage != true`, orderable: true },
    { id: 'all', title: 'All reviews', filter: inLang, orderable: false },
  ];
};

export const MENU: MenuGroup[] = [
  { title: 'English pages', items: pages('en') },
  { title: 'English content', items: content('en') },
  { title: 'French pages', items: pages('fr') },
  { title: 'French content', items: content('fr') },
  {
    title: 'Settings',
    items: [
      { kind: 'document', title: 'Site settings', id: 'settings', type: 'settings' },
      { kind: 'document', title: 'French settings', id: 'settingsFr', type: 'settingsFr' },
      { kind: 'all', title: 'Fabrics', type: 'fabric' },
    ],
  },
];

/** Types that exist once per language (or once overall): never created or deleted as free documents. */
export const SINGLETON_TYPES: string[] = [...Object.values(PAGE_TYPES), 'settings', 'settingsFr'];

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Content')
    .items(
      MENU.map((group) =>
        S.listItem()
          .id(group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
          .title(group.title)
          .child(
            S.list()
              .title(group.title)
              .items(
                group.items.map((item) => {
                  if (item.kind === 'document') {
                    return S.listItem()
                      .id(item.id)
                      .title(item.title)
                      .child(S.document().schemaType(item.type).documentId(item.id).title(item.title));
                  }
                  if (item.kind === 'all') {
                    return S.documentTypeListItem(item.type).title(item.title);
                  }
                  if (item.kind === 'testimonials') {
                    return S.listItem()
                      .id(`testimonials-${item.lang}`)
                      .title(item.title)
                      .child(
                        S.list()
                          .title(item.title)
                          .items(
                            testimonialViews(item.lang).map((v) =>
                              v.orderable
                                ? orderableDocumentListDeskItem({
                                    type: 'testimonial',
                                    id: `testimonials-${v.id}-${item.lang}`,
                                    title: v.title,
                                    filter: v.filter,
                                    // Made in "All reviews" instead, which sets the language
                                    createIntent: false,
                                    S,
                                    context,
                                  })
                                : S.listItem()
                                    .id(`testimonials-${v.id}-${item.lang}`)
                                    .title(v.title)
                                    .child(
                                      S.documentList()
                                        .title(v.title)
                                        .schemaType('testimonial')
                                        .filter(`_type == "testimonial" && ${v.filter}`)
                                        .defaultOrdering([{ field: 'orderRank', direction: 'asc' }])
                                        .initialValueTemplates([S.initialValueTemplateItem(item.template)]),
                                    ),
                            ),
                          ),
                      );
                  }
                  return S.listItem()
                    .id(`${item.type}-${item.template}`)
                    .title(item.title)
                    .child(
                      S.documentList()
                        .title(item.title)
                        .schemaType(item.type)
                        .filter(item.filter)
                        .params(item.params)
                        .initialValueTemplates([S.initialValueTemplateItem(item.template)]),
                    );
                }),
              ),
          ),
      ),
    );
