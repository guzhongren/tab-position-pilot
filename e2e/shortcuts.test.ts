import { test, expect } from './fixtures';

// Chrome silently leaves a command unbound when the suggested key conflicts,
// which is why the shortcuts "do nothing" instead of erroring.
test('should bind both sorting commands when the extension is loaded', async ({ sw }) => {
  const commands = await sw.evaluate(() => chrome.commands.getAll());
  const shortcut = (name: string) =>
    commands.find(c => c.name === name)?.shortcut ?? '';

  expect(shortcut('sort-by-title')).not.toBe('');
  expect(shortcut('sort-by-url')).not.toBe('');
});
