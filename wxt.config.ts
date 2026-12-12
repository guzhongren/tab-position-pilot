import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  manifest: ({ browser }) => ({
    name: 'Tab Position Pilot',
    description:
      'Precise control over new tab position, close activation and tab sorting.',
    permissions: ['tabs', 'storage'],
    key: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAro6XQE2tCUqqTIph50+0+abpCdWk14NXYjPDOnGzRDUZyDL0MPqERPWof5KTlqMvOpixPRKv/vVSwnOcD/SPGNMYzHVn+z6JIgNHz9Ab06lunND5gNl418+f0yRYDeeeU1afmka4rhpAzQJ2VIJ5pS/jD9hM2eAs9JighlmiDjFVfMfWsUBuk6GBcKdU3FbhV17dIoNtECUfYY5qb6ga4YidZ/YykrmnEA0Z5LtRD2aWYx9VWxEWm9M3YYZCjCJsEm2FEA8sgh2CBJ2ClmxseE+/lcfhwyu+Hj+XhM7zPzuxQJU98oBv/nucGAsaPE5I5XNFE2EYYWVGRtq0Mtz3vwIDAQAB',
    commands: {
      'sort-by-title': {
        // Option+letter is swallowed as text input on macOS, so use Control+Shift there.
        suggested_key: { default: 'Alt+T', mac: 'MacCtrl+Shift+T' },
        description: 'Sort tabs by title',
      },
      'sort-by-url': {
        suggested_key: { default: 'Alt+U', mac: 'MacCtrl+Shift+U' },
        description: 'Sort tabs by URL',
      },
    },
    ...(browser === 'firefox'
      ? {
          browser_specific_settings: {
            gecko: {
              // TODO: replace with your own stable id before publishing to AMO
              id: 'tab-position-pilot@example.com',
              data_collection_permissions: { required: ['none'] },
            },
          },
        }
      : {}),
  }),
});
