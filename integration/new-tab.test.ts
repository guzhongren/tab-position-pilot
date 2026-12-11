import { describe, it, expect } from 'vitest';
import { handleNewTab } from '../src/utils/background/new-tab';
import { settingsItem } from '../src/utils/settings';
import { DEFAULT_SETTINGS } from '../src/utils/defaults';
import { chromeMock } from './chrome-mock';

describe('handleNewTab', () => {
  it('should place the new tab right of the opener when position is rightOfOpener given an opener tab', async () => {
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, newTabPositionWithOpener: 'rightOfOpener' });
    const opener = await chromeMock.tabs.create({ url: 'https://a.com', index: 1 });
    const newTab = await chromeMock.tabs.create({
      url: 'https://b.com', openerTabId: opener.id, index: 2,
    });
    await handleNewTab(newTab);
    const moved = await chromeMock.tabs.get(newTab.id);
    expect(moved.index).toBe(opener.index + 1);
  });

  it('should clamp to the pinned count when the opener is pinned given rightOfOpener', async () => {
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, newTabPositionWithOpener: 'rightOfOpener' });
    const pinned = await chromeMock.tabs.create({ url: 'https://p.com', pinned: true, index: 0 });
    await chromeMock.tabs.create({ url: 'https://n.com', index: 1 });
    const newTab = await chromeMock.tabs.create({
      url: 'https://x.com', openerTabId: pinned.id, index: 2,
    });
    await handleNewTab(newTab);
    const moved = await chromeMock.tabs.get(newTab.id);
    expect(moved.index).toBe(1);
  });

  it('should place the new tab last when there is no opener given newTabPositionNoOpener is last', async () => {
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, newTabPositionNoOpener: 'last' });
    await chromeMock.tabs.create({ url: 'https://a.com', index: 0 });
    await chromeMock.tabs.create({ url: 'https://b.com', index: 1 });
    const newTab = await chromeMock.tabs.create({ url: 'chrome://newtab', index: 2 });
    await handleNewTab(newTab);
    const moved = await chromeMock.tabs.get(newTab.id);
    expect(moved.index).toBe(2);
  });

  it('should use the no-opener position when Chrome sets openerTabId on a Ctrl+T tab given the new tab page url', async () => {
    await settingsItem.setValue({
      ...DEFAULT_SETTINGS,
      newTabPositionWithOpener: 'leftOfOpener',
      newTabPositionNoOpener: 'first',
    });
    await chromeMock.tabs.create({ url: 'https://a.com', index: 0 });
    const opener = await chromeMock.tabs.create({ url: 'https://b.com', index: 1 });
    const newTab = await chromeMock.tabs.create({
      url: 'chrome://newtab/', openerTabId: opener.id, index: 2,
    });
    await handleNewTab(newTab);
    const moved = await chromeMock.tabs.get(newTab.id);
    expect(moved.index).toBe(0);
  });

  it('should deactivate the new tab when activation is background given an active new tab', async () => {
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, newTabActivation: 'background' });
    const opener = await chromeMock.tabs.create({ url: 'https://a.com', index: 0 });
    const newTab = await chromeMock.tabs.create({
      url: 'https://b.com', openerTabId: opener.id, index: 1, active: true,
    });
    await handleNewTab(newTab);
    const fetched = await chromeMock.tabs.get(newTab.id);
    expect(fetched.active).toBe(false);
  });
});
