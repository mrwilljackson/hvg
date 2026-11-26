import type { SchemaTypeDefinition } from 'sanity';
import { faq, fabric, post, testimonial } from './content';
import { pageTypes } from './pages';
import { settings, settingsFr } from './settings';

export { PAGE_TYPES } from './pages';

export const schemaTypes: SchemaTypeDefinition[] = [...pageTypes, settings, settingsFr, faq, testimonial, post, fabric];
