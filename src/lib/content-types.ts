import type { PortableTextBlock } from '@portabletext/types';
import type { BookingOption } from './booking';

/** A Sanity image field: a reference to the asset, plus the crop point when one is set. */
export type SanityImage = {
  _type?: 'image';
  asset: { _ref: string; _type?: 'reference' };
  hotspot?: { x: number; y: number; width: number; height: number };
  crop?: { top: number; bottom: number; left: number; right: number };
};

/** A photo with its description and credit (both sit on the image object itself). An empty credit shows nothing. */
export type Photo = SanityImage & { alt: string; credit: string };

export type RichText = PortableTextBlock[];

export type Seo = { title: string; description: string };
export type Button = { label: string; href: string | null; booking: BookingOption | 'none' };
export type Card = { heading: string; body: string; button: Button };
export type CalendlyLinks = Partial<Record<BookingOption, string | null>>;

type Common = { seo: Seo; fabric: string | null };

export type HomePage = Common & {
  showTestimonial: boolean;
  heroLine1: string;
  heroLine2: string;
  intro: { photo: Photo | null; lead: string; body: string; button: Button };
  benefits: { heading: string; lines: string[] };
  cards: Card[];
  experience: { photo: Photo | null; heading: string; lead: string; body: string; button: Button };
  services: Card[];
};

export type CoachingPage = Common & {
  showTestimonial: boolean;
  heroHeading: string;
  intro: { photo: Photo | null; lead: string; body: string };
  packages: { heading: string; subheading: string; lead: string; body: string; price: string; button: Button }[];
};

export type BookACallPage = Common & {
  showTestimonial: boolean;
  heroHeading: string;
  boxHeading: string;
  optionsHeading: string;
  options: { option: BookingOption; label: string; sublabel: string }[];
};

export type FaqPage = Common & {
  showTestimonial: boolean;
  heroHeading: string;
  intro: RichText;
  /** FAQ slugs, in display order. */
  questions: string[];
};

export type ReviewsPage = Common & { heroHeading: string; intro: string };

/** Story, consulting, facilitation, privacy, terms and legal notice share one shape. */
export type BodyPage = Common & { showTestimonial: boolean; heroHeading: string; body: RichText };

export type PageData = {
  home: HomePage;
  coaching: CoachingPage;
  bookACall: BookACallPage;
  story: BodyPage;
  faq: FaqPage;
  reviews: ReviewsPage;
  consulting: BodyPage;
  facilitation: BodyPage;
  privacy: BodyPage;
  terms: BodyPage;
  legal: BodyPage;
};
export type PageKey = keyof PageData;

export type Settings = {
  defaultFabric: string;
  calendly: CalendlyLinks;
  bookingFallback: string;
  contactEmail: string;
  footer: { websiteLabel: string; privacyLabel: string; termsLabel: string; companyDetails: string };
  blogCta: { text: string; buttonLabel: string };
  seo: Seo;
  ogImage: Photo | null;
};

export type Testimonial = {
  /** The document's `_id`, which quote blocks reference. */
  id: string;
  slug: string;
  name: string;
  role: string | null;
  quote: string;
  homeFeature: boolean;
  reviewsPage: boolean;
  translated?: boolean;
};
export type Fabric = { slug: string; name: string; tile: SanityImage };
export type Faq = { id: string; slug: string; question: string; answer: RichText };
