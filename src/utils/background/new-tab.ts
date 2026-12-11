import { settingsItem } from '../settings';
import { computeTargetIndex } from '../core/tab-position-core';

export interface NewTabLike {
  id?: number;
  active: boolean;
  openerTabId?: number;
  windowId: number;
  url?: string;
  pendingUrl?: string;
}

// Chrome sets openerTabId on Ctrl+T / new tab button tabs too (crbug 406427231),
// so the new tab page is the only thing separating them from link-opened tabs.
// ponytail: heuristic — a custom (extension) new tab page falls back to link-open handling.
const isNewTabPage = (tab: NewTabLike) =>
  [tab.url, tab.pendingUrl].some(u => u?.startsWith('chrome://newtab'));

export async function handleNewTab(tab: NewTabLike) {
  if (tab.id == null) return;
  const settings = await settingsItem.getValue();

  if (settings.newTabActivation === 'background' && tab.active) {
    chrome.tabs.update(tab.id, { active: false }).catch(() => {});
  } else if (settings.newTabActivation === 'foreground' && !tab.active) {
    chrome.tabs.update(tab.id, { active: true }).catch(() => {});
  }

  const hasOpener = tab.openerTabId != null && !isNewTabPage(tab);
  const pos = hasOpener
    ? settings.newTabPositionWithOpener
    : settings.newTabPositionNoOpener;
  if (pos === 'chromeDefault') return;

  let opener: chrome.tabs.Tab | undefined;
  if (hasOpener) {
    opener = await chrome.tabs.get(tab.openerTabId!).catch(() => undefined);
  }
  if (!opener) {
    const [active] = await chrome.tabs.query({
      active: true,
      windowId: tab.windowId,
    });
    opener = active;
  }

  const pinnedCount = (
    await chrome.tabs.query({ windowId: tab.windowId, pinned: true })
  ).length;

  const targetIndex = computeTargetIndex(pos, {
    opener: opener ? { index: opener.index, pinned: opener.pinned } : undefined,
    pinnedCount,
  });
  if (targetIndex == null) return;

  try {
    await chrome.tabs.move(tab.id, { index: targetIndex });
  } catch {
    // Keep Chrome's actual result when pinned/group constraints block the move
  }
}
