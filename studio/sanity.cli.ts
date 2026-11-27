import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'placeholder',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // The hosted Studio's app id, so `npm run deploy` updates it instead of asking
  deployment: {
    appId: 'kcvbf1hmgyy98fvm9qgig2hv',
  },
});
