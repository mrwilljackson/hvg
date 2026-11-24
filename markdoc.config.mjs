// Blocks Hannah can insert into blog posts (see insertBlocks in keystatic.config.ts).
// Page text draws the same blocks in src/lib/rich-text.ts.
import { component, defineMarkdocConfig } from '@astrojs/markdoc/config';

const bookingOptions = ['none', 'coaching', 'discovery', 'facilitation', 'consulting'];

export default defineMarkdocConfig({
  tags: {
    quote: {
      render: component('./src/components/blocks/QuoteBlock.astro'),
      selfClosing: true,
      attributes: { testimonial: { type: String, required: true } },
    },
    bookCall: {
      render: component('./src/components/blocks/BookCallBlock.astro'),
      selfClosing: true,
      attributes: {
        text: { type: String },
        buttonLabel: { type: String },
        booking: { type: String, matches: bookingOptions },
      },
    },
    faq: {
      render: component('./src/components/blocks/FaqBlock.astro'),
      selfClosing: true,
      attributes: { faq: { type: String, required: true } },
    },
  },
});
