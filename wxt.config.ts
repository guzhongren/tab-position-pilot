import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Tab Position Pilot',
    description:
      'Precise control over new tab position, close activation and tab sorting.',
    permissions: ['tabs', 'storage'],
    // Fill in the public key Base64 for P3-3 multi-device sync verification.
    // Leave empty until then.
    // key: '<public key Base64>',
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
  },
});
