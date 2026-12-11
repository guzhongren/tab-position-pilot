import { storage } from '#imports';

interface TabMeta {
  index: number;
  openerTabId?: number;
  windowId: number;
}

export interface TabRemovedSnapshot {
  meta: TabMeta | undefined;
  wasActive: boolean;
  recentStack: number[];
}

const meta = new Map<number, TabMeta>();
let recentStack: number[] = [];
let lastActive: number | undefined;

const recentItem = storage.defineItem<number[]>('session:recentStack', {
  fallback: [],
});

export async function initTabState() {
  recentStack = (await recentItem.getValue()) ?? [];
  const tabs = await chrome.tabs.query({});

  meta.clear();
  for (const t of tabs) {
    if (t.id != null) {
      meta.set(t.id, {
        index: t.index,
        openerTabId: t.openerTabId,
        windowId: t.windowId,
      });
    }
  }

  const [active] = await chrome.tabs.query({ active: true });
  if (active?.id != null) {
    lastActive = active.id;
    recentStack = [active.id, ...recentStack.filter(id => id !== active.id)];
  }

  const alive = new Set(meta.keys());
  recentStack = recentStack.filter(id => alive.has(id));
  await recentItem.setValue(recentStack);
}

export function registerTabStateListeners() {
  chrome.tabs.onActivated.addListener(({ tabId }) => {
    lastActive = tabId;
    recentStack = [tabId, ...recentStack.filter(id => id !== tabId)];
    recentItem.setValue(recentStack);
  });

  chrome.tabs.onCreated.addListener(tab => {
    if (tab.id != null) {
      meta.set(tab.id, {
        index: tab.index,
        openerTabId: tab.openerTabId,
        windowId: tab.windowId,
      });
    }
  });

  chrome.tabs.onMoved.addListener((tabId, { toIndex }) => {
    const m = meta.get(tabId);
    if (m) meta.set(tabId, { ...m, index: toIndex });
  });
}

export function getMeta(tabId: number) {
  return meta.get(tabId);
}

export function snapshotAndRemove(tabId: number): TabRemovedSnapshot {
  const m = meta.get(tabId);
  const wasActive = tabId === lastActive;
  const stack = [...recentStack];

  meta.delete(tabId);
  recentStack = recentStack.filter(id => id !== tabId);
  recentItem.setValue(recentStack);

  return { meta: m, wasActive, recentStack: stack };
}

/** Test-only: clear in-memory state */
export function resetTabStateForTest() {
  meta.clear();
  recentStack = [];
  lastActive = undefined;
}
