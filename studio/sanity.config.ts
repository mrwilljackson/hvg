import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemas';
import { SINGLETON_TYPES, structure } from './structure';
import { getTemplates, languageTemplates } from './templates';

const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore']);

export default defineConfig({
  name: 'default',
  title: 'Hannah Gibbin',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'placeholder',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    templates: getTemplates,
  },
  document: {
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === 'global'
        ? prev.filter((o) => o.templateId === 'fabric' || languageTemplates.some((t) => t.id === o.templateId))
        : prev,
    actions: (prev, { schemaType }) =>
      SINGLETON_TYPES.includes(schemaType) ? prev.filter((a) => a.action && SINGLETON_ACTIONS.has(a.action)) : prev,
  },
});
