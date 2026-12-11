import { describe, it, expect } from 'vitest';
import { sortTabs } from '../src/utils/background/sort-tabs';
import { chromeMock, TEST_WINDOW_ID } from './chrome-mock';

describe('sortTabs', () => {
  it('should keep a tab group atomic when sorting given tabs sharing a groupId', async () => {
    await chromeMock.tabs.create({ url: 'https://z.com', index: 0, groupId: 1 });
    await chromeMock.tabs.create({ url: 'https://a.com', index: 1, groupId: 1 });
    await chromeMock.tabs.create({ url: 'https://m.com', index: 2 });

    await sortTabs(TEST_WINDOW_ID, 'url');

    const tabs = await chromeMock.tabs.query({ windowId: TEST_WINDOW_ID });
    const group = tabs.filter(t => t.groupId === 1).sort((a, b) => a.index - b.index);
    expect(group.map(t => t.url)).toEqual(['https://z.com', 'https://a.com']);
  });

  it('should re-group tabs when Chrome ungroups them during the sort given grouped tabs', async () => {
    const g1 = await chromeMock.tabs.create({ url: 'https://z.com', index: 0, groupId: 1 });
    const g2 = await chromeMock.tabs.create({ url: 'https://a.com', index: 1, groupId: 1 });

    await sortTabs(TEST_WINDOW_ID, 'url');

    const t1 = await chromeMock.tabs.get(g1.id);
    const t2 = await chromeMock.tabs.get(g2.id);
    expect(t1.groupId).toBe(1);
    expect(t2.groupId).toBe(1);
  });
});
