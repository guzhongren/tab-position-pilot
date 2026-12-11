import { test, expect } from './fixtures';

test('should keep pinned tabs first when tabs are created given a pinned tab exists', async ({ sw }) => {
  await sw.evaluate(async () => {
    await chrome.tabs.create({ url: 'https://z.com', pinned: true });
    await chrome.tabs.create({ url: 'https://a.com' });
    await chrome.tabs.create({ url: 'https://b.com' });
  });

  const tabs = await sw.evaluate(() => chrome.tabs.query({ currentWindow: true }));
  expect(tabs[0]!.pinned).toBe(true);
});
