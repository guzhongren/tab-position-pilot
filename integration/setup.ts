import { beforeEach } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { chromeMock } from './chrome-mock';

// Globals must be set before test modules import #imports:
// @wxt-dev/browser reads globalThis at module evaluation, and setup files run first.
(globalThis as Record<string, unknown>).chrome = fakeBrowser;
(globalThis as Record<string, unknown>).browser = fakeBrowser;

beforeEach(() => {
  fakeBrowser.reset();
  chromeMock.reset();
  chromeMock.install();
});
