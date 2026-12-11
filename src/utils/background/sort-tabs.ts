import {
  buildSortUnits,
  planSortOrder,
  TAB_GROUP_ID_NONE,
  type RawTab,
} from '../core/sort-core';

export async function sortTabs(windowId: number, key: 'title' | 'url') {
  const tabs = await chrome.tabs.query({ windowId });
  const rawTabs: RawTab[] = tabs
    .filter(t => t.id != null)
    .map(t => ({
      id: t.id!,
      index: t.index,
      pinned: t.pinned,
      groupId: t.groupId,
      title: t.title,
      url: t.url,
    }));

  const pinnedCount = rawTabs.filter(t => t.pinned).length;
  const units = buildSortUnits(rawTabs, key);
  const plan = planSortOrder(units, pinnedCount);

  const originalGroup = new Map<number, number>();
  for (const t of rawTabs) {
    if (t.groupId != null && t.groupId !== TAB_GROUP_ID_NONE) {
      originalGroup.set(t.id, t.groupId);
    }
  }

  for (const move of plan) {
    try {
      await chrome.tabs.move(move.tabId, { index: move.targetIndex });
    } catch {
      // Skip moves rejected by pinned/group constraints
    }
  }

  // Re-group tabs that Chrome ungrouped while moving
  for (const [tabId, groupId] of originalGroup) {
    try {
      const tab = await chrome.tabs.get(tabId);
      if (tab.groupId !== groupId) {
        await chrome.tabs.group({ tabIds: [tabId], groupId });
      }
    } catch {
      // Tab or group no longer exists, skip
    }
  }
}
