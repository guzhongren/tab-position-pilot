import { test, expect } from './fixtures';

test('should render the popup and persist a setting change when a radio option is clicked given the extension is loaded', async ({ context, extensionId }) => {
  const page = await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  await expect(page.getByRole('heading', { name: 'Tab Position Pilot' })).toBeVisible();
  await expect(page.getByText('Tab position control')).toBeVisible();
  await page.getByLabel('First').first().click();

  const [sw] = context.serviceWorkers();
  const stored = await sw!.evaluate(() => chrome.storage.sync.get('settings'));
  expect((stored.settings as { newTabPositionWithOpener: string }).newTabPositionWithOpener).toBe('first');
});
