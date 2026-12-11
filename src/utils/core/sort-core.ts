export const TAB_GROUP_ID_NONE = -1;

export interface RawTab {
  id: number;
  index: number;
  pinned: boolean;
  groupId?: number;
  title?: string;
  url?: string;
}

export interface SortUnit {
  tabs: RawTab[];
  sortKey: string;
  originalIndex: number;
}

export interface PlannedMove {
  tabId: number;
  targetIndex: number;
}

export function buildSortUnits(tabs: RawTab[], key: 'title' | 'url'): SortUnit[] {
  const unpinned = tabs.filter(t => !t.pinned);
  const groupMap = new Map<number, RawTab[]>();
  const standalone: RawTab[] = [];

  for (const tab of unpinned) {
    if (tab.groupId != null && tab.groupId !== TAB_GROUP_ID_NONE) {
      const list = groupMap.get(tab.groupId) ?? [];
      list.push(tab);
      groupMap.set(tab.groupId, list);
    } else {
      standalone.push(tab);
    }
  }

  const units: SortUnit[] = [];

  for (const tab of standalone) {
    units.push({
      tabs: [tab],
      sortKey: (key === 'title' ? tab.title : tab.url) ?? '',
      originalIndex: tab.index,
    });
  }

  for (const groupTabs of groupMap.values()) {
    groupTabs.sort((a, b) => a.index - b.index);
    const first = groupTabs[0]!;
    units.push({
      tabs: groupTabs,
      sortKey: (key === 'title' ? first.title : first.url) ?? '',
      originalIndex: first.index,
    });
  }

  return units;
}

export function compareUnits(a: SortUnit, b: SortUnit): number {
  const cmp = a.sortKey.localeCompare(b.sortKey, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
  return cmp !== 0 ? cmp : a.originalIndex - b.originalIndex;
}

export function planSortOrder(units: SortUnit[], startIndex: number): PlannedMove[] {
  const sorted = [...units].sort(compareUnits);
  const plan: PlannedMove[] = [];
  let cursor = startIndex;
  for (const unit of sorted) {
    for (const tab of unit.tabs) {
      plan.push({ tabId: tab.id, targetIndex: cursor });
      cursor++;
    }
  }
  return plan;
}
