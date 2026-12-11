import type { AfterClose } from '../types';
import { pickNextFromStack } from './recent-stack';

export interface TabInfo {
  id: number;
  index: number;
  pinned: boolean;
  openerTabId?: number;
}

export interface AfterCloseContext {
  closedIndex: number;
  closedOpenerTabId?: number;
  remainingTabs: TabInfo[];
  recentStack: number[];
}

export function resolveAfterCloseTarget(
  strategy: AfterClose,
  ctx: AfterCloseContext,
): number | undefined {
  if (strategy === 'chromeDefault') return undefined;

  const { closedIndex, closedOpenerTabId, remainingTabs, recentStack } = ctx;
  if (remainingTabs.length === 0) return undefined;

  switch (strategy) {
    case 'left':
      return remainingTabs.filter(t => t.index < closedIndex).at(-1)?.id;
    case 'right':
      return remainingTabs.find(t => t.index > closedIndex)?.id;
    case 'first': {
      const firstNonPinned = remainingTabs.find(t => !t.pinned);
      if (firstNonPinned) return firstNonPinned.id;
      return remainingTabs[0]!.id;
    }
    case 'last':
      return remainingTabs[remainingTabs.length - 1]!.id;
    case 'opener':
      if (closedOpenerTabId == null) return undefined;
      return remainingTabs.find(t => t.id === closedOpenerTabId)?.id;
    case 'recentlyUsed': {
      const aliveIds = new Set(remainingTabs.map(t => t.id));
      return pickNextFromStack(recentStack, aliveIds);
    }
  }
}
