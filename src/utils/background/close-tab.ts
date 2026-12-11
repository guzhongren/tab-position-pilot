import { settingsItem } from '../settings';
import { snapshotAndRemove } from './tab-state';
import { resolveAfterCloseTarget, type TabInfo } from '../core/after-close-core';

export interface RemovedInfo {
  windowId: number;
  isWindowClosing: boolean;
}

export async function handleRemoved(tabId: number, removeInfo: RemovedInfo) {
  // Take the snapshot synchronously, before any await
  const snapshot = snapshotAndRemove(tabId);

  if (removeInfo.isWindowClosing) return;
  if (!snapshot.wasActive) return;

  const settings = await settingsItem.getValue();
  if (settings.afterClose === 'chromeDefault') return;

  const tabs = await chrome.tabs.query({ windowId: removeInfo.windowId });
  if (tabs.length === 0) return;

  const targetId = resolveAfterCloseTarget(settings.afterClose, {
    closedIndex: snapshot.meta?.index ?? -1,
    closedOpenerTabId: snapshot.meta?.openerTabId,
    remainingTabs: tabs.map<TabInfo>(t => ({
      id: t.id!,
      index: t.index,
      pinned: t.pinned,
      openerTabId: t.openerTabId,
    })),
    recentStack: snapshot.recentStack,
  });

  if (targetId != null) {
    await chrome.tabs.update(targetId, { active: true }).catch(() => {});
  }
}
