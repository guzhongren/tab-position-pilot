import { describe, it, expect } from 'vitest';
import { buildSortUnits, compareUnits, planSortOrder } from './sort-core';
import type { RawTab, SortUnit } from './sort-core';

const tab = (id: number, index: number, extra: Partial<RawTab> = {}): RawTab => ({
  id, index, pinned: false, ...extra,
});

const unit = (ids: number[], sortKey: string, originalIndex: number): SortUnit => ({
  tabs: ids.map(id => ({ id, index: originalIndex, pinned: false })),
  sortKey,
  originalIndex,
});

describe('buildSortUnits', () => {
  it('should return an empty list when there are no tabs given an empty window', () => {
    expect(buildSortUnits([], 'title')).toEqual([]);
  });
  it('should return one unit when there is a single unpinned tab given no group', () => {
    const units = buildSortUnits([tab(1, 0, { title: 'A' })], 'title');
    expect(units).toHaveLength(1);
    expect(units[0]!.sortKey).toBe('A');
    expect(units[0]!.tabs.map(t => t.id)).toEqual([1]);
  });
  it('should exclude pinned tabs when building units given a pinned and an unpinned tab', () => {
    const units = buildSortUnits([
      tab(1, 0, { pinned: true, title: 'Z' }),
      tab(2, 1, { title: 'A' }),
    ], 'title');
    expect(units).toHaveLength(1);
    expect(units[0]!.tabs[0]!.id).toBe(2);
  });
  it('should treat groupId -1 as standalone when building units given an ungrouped tab', () => {
    const units = buildSortUnits([tab(1, 0, { groupId: -1, title: 'A' })], 'title');
    expect(units).toHaveLength(1);
    expect(units[0]!.tabs).toHaveLength(1);
  });
  it('should treat a missing groupId as standalone when building units given an ungrouped tab', () => {
    const units = buildSortUnits([tab(1, 0, { groupId: undefined, title: 'A' })], 'title');
    expect(units).toHaveLength(1);
    expect(units[0]!.tabs).toHaveLength(1);
  });
  it('should return one unit per tab when given multiple standalone tabs', () => {
    const units = buildSortUnits([
      tab(1, 0, { title: 'A' }),
      tab(2, 1, { title: 'B' }),
    ], 'title');
    expect(units).toHaveLength(2);
  });
  it('should keep a tab group atomic when building units given tabs sharing a groupId', () => {
    const units = buildSortUnits([
      tab(1, 0, { groupId: 1, title: 'B' }),
      tab(2, 1, { groupId: 1, title: 'A' }),
      tab(3, 2, { groupId: 1, title: 'C' }),
    ], 'title');
    expect(units).toHaveLength(1);
    expect(units[0]!.tabs.map(t => t.id)).toEqual([1, 2, 3]);
    expect(units[0]!.sortKey).toBe('B');
  });
  it("should use the tab url as sort key when the key is 'url'", () => {
    const units = buildSortUnits([tab(1, 0, { url: 'https://a.com', title: 'B' })], 'url');
    expect(units[0]!.sortKey).toBe('https://a.com');
  });
  it('should fall back to an empty string when the title is missing', () => {
    expect(buildSortUnits([tab(1, 0)], 'title')[0]!.sortKey).toBe('');
  });
  it('should fall back to an empty string when the url is missing', () => {
    expect(buildSortUnits([tab(1, 0)], 'url')[0]!.sortKey).toBe('');
  });
  it("should use the group's first tab url when the key is 'url' given grouped tabs", () => {
    const units = buildSortUnits([
      tab(1, 0, { groupId: 1, url: 'https://b.com' }),
      tab(2, 1, { groupId: 1, url: 'https://a.com' }),
    ], 'url');
    expect(units[0]!.sortKey).toBe('https://b.com');
  });
  it("should fall back to an empty string when the group's first url is missing", () => {
    const units = buildSortUnits([
      tab(1, 0, { groupId: 1 }),
      tab(2, 1, { groupId: 1, url: 'https://a.com' }),
    ], 'url');
    expect(units[0]!.sortKey).toBe('');
  });
  it('should fall back to an empty string when the group first title is missing', () => {
    const units = buildSortUnits([
      tab(1, 0, { groupId: 1 }),
      tab(2, 1, { groupId: 1, title: 'X' }),
    ], 'title');
    expect(units[0]!.sortKey).toBe('');
  });
  it('should return one unit per group when given multiple groups', () => {
    const units = buildSortUnits([
      tab(1, 0, { groupId: 1, title: 'A' }),
      tab(2, 1, { groupId: 2, title: 'B' }),
    ], 'title');
    expect(units).toHaveLength(2);
  });
});

describe('compareUnits', () => {
  it('should sort ascending when sort keys differ', () => {
    expect(compareUnits(unit([], 'apple', 0), unit([], 'banana', 0))).toBeLessThan(0);
    expect(compareUnits(unit([], 'banana', 0), unit([], 'apple', 0))).toBeGreaterThan(0);
  });
  it('should fall back to originalIndex when sort keys are equal', () => {
    expect(compareUnits(unit([], 'same', 1), unit([], 'same', 3))).toBeLessThan(0);
    expect(compareUnits(unit([], 'same', 3), unit([], 'same', 1))).toBeGreaterThan(0);
  });
  it('should sort Chinese keys by pinyin when comparing them', () => {
    expect(compareUnits(unit([], '啊', 0), unit([], '波', 0))).toBeLessThan(0);
  });
  it('should compare numbers numerically when sort keys contain numeric segments', () => {
    expect(compareUnits(unit([], 'tab2', 0), unit([], 'tab10', 0))).toBeLessThan(0);
  });
});

describe('planSortOrder', () => {
  it('should return an empty plan when there are no units', () => {
    expect(planSortOrder([], 0)).toEqual([]);
  });
  it('should emit one move when given a single unit', () => {
    expect(planSortOrder([unit([1], 'A', 0)], 0)).toEqual([
      { tabId: 1, targetIndex: 0 },
    ]);
  });
  it('should order moves by sort key when units are out of order', () => {
    expect(planSortOrder([unit([1], 'B', 0), unit([2], 'A', 1)], 0)).toEqual([
      { tabId: 2, targetIndex: 0 },
      { tabId: 1, targetIndex: 1 },
    ]);
  });
  it('should assign consecutive target indexes inside a unit when the unit has multiple tabs', () => {
    expect(planSortOrder([unit([10, 11, 12], 'A', 0), unit([20], 'B', 5)], 0)).toEqual([
      { tabId: 10, targetIndex: 0 },
      { tabId: 11, targetIndex: 1 },
      { tabId: 12, targetIndex: 2 },
      { tabId: 20, targetIndex: 3 },
    ]);
  });
  it('should start from startIndex when it is non-zero', () => {
    expect(planSortOrder([unit([1], 'A', 0)], 5)).toEqual([
      { tabId: 1, targetIndex: 5 },
    ]);
  });
});
