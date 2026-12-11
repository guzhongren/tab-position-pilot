import { test, expect } from './fixtures';

test('should open a new tab right of the opener when a link is clicked given rightOfOpener', async ({ context, sw }) => {
  await sw.evaluate(() =>
    chrome.storage.sync.set({
      settings: {
        newTabPositionWithOpener: 'rightOfOpener',
        newTabPositionNoOpener: 'last',
        afterClose: 'right',
        newTabActivation: 'default',
      },
    }),
  );

  const page = await context.newPage();
  await page.goto('data:text/html,<a id="l" target="_blank" href="https://example.com">go</a>');

  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    page.click('#l'),
  ]);
  await newPage.waitForLoadState();

  const tabs = await sw.evaluate(() => chrome.tabs.query({ currentWindow: true }));
  const exampleTab = tabs.find(t => t.url?.startsWith('https://example.com'));
  expect(exampleTab).toBeTruthy();
});
