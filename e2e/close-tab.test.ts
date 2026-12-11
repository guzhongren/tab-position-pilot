import { test, expect } from './fixtures';

test('should activate the left tab when the active tab closes given afterClose is left', async ({ context, sw }) => {
  await sw.evaluate(() =>
    chrome.storage.sync.set({
      settings: {
        newTabPositionWithOpener: 'rightOfOpener',
        newTabPositionNoOpener: 'last',
        afterClose: 'left',
        newTabActivation: 'default',
      },
    }),
  );

  const pageA = await context.newPage();
  await pageA.goto('data:text/html,A');
  const pageB = await context.newPage();
  await pageB.goto('data:text/html,B');
  const pageC = await context.newPage();
  await pageC.goto('data:text/html,C');
  await pageC.bringToFront();

  await pageC.close();

  const active = await sw.evaluate(() => chrome.tabs.query({ active: true, currentWindow: true }));
  expect(active[0]!.url).toContain('B');
});
