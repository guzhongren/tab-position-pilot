import { describe, it, expect, vi } from 'vitest';
import { handleRemoved } from '../src/utils/background/close-tab';
import { initTabState, resetTabStateForTest } from '../src/utils/background/tab-state';
import { settingsItem } from '../src/utils/settings';
import { DEFAULT_SETTINGS } from '../src/utils/defaults';
import { chromeMock } from './chrome-mock';

describe('handleRemoved', () => {
  it('should activate the left tab when the active tab closes given afterClose is left', async () => {
    resetTabStateForTest();
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, afterClose: 'left' });
    const b = await chromeMock.tabs.create({ url: 'https://b.com', index: 1 });
    const c = await chromeMock.tabs.create({ url: 'https://c.com', index: 2 });
    await chromeMock.tabs.update(c.id, { active: true });
    await initTabState();

    await chromeMock.tabs.remove(c.id);
    await handleRemoved(c.id, { windowId: c.windowId, isWindowClosing: false });

    const [active] = await chromeMock.tabs.query({ active: true });
    expect(active!.id).toBe(b.id);
  });

  it('should not update any tab when a background tab closes given afterClose is left', async () => {
    resetTabStateForTest();
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, afterClose: 'left' });
    const a = await chromeMock.tabs.create({ url: 'https://a.com', index: 0 });
    const b = await chromeMock.tabs.create({ url: 'https://b.com', index: 1 });
    await chromeMock.tabs.update(a.id, { active: true });
    await initTabState();

    const spy = vi.spyOn(chromeMock.tabs, 'update');
    await chromeMock.tabs.remove(b.id);
    await handleRemoved(b.id, { windowId: b.windowId, isWindowClosing: false });

    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('should not intervene when the window is closing given afterClose is left', async () => {
    resetTabStateForTest();
    await settingsItem.setValue({ ...DEFAULT_SETTINGS, afterClose: 'left' });
    const a = await chromeMock.tabs.create({ url: 'https://a.com', index: 0 });
    await chromeMock.tabs.update(a.id, { active: true });
    await initTabState();

    const spy = vi.spyOn(chromeMock.tabs, 'update');
    await handleRemoved(a.id, { windowId: a.windowId, isWindowClosing: true });
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});
