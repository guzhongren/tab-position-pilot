import { describe, it, expect } from 'vitest';
import { resolveAfterCloseTarget } from './after-close-core';
import type { AfterCloseContext, TabInfo } from './after-close-core';

const tab = (id: number, index: number, extra: Partial<TabInfo> = {}): TabInfo => ({
  id, index, pinned: false, ...extra,
});

const baseCtx = (overrides: Partial<AfterCloseContext> = {}): AfterCloseContext => ({
  closedIndex: 2,
  remainingTabs: [tab(1, 0), tab(2, 1), tab(4, 3)],
  recentStack: [],
  ...overrides,
});

describe('resolveAfterCloseTarget', () => {
  it("should return undefined when strategy is 'chromeDefault' given a populated window", () => {
    expect(resolveAfterCloseTarget('chromeDefault', baseCtx())).toBeUndefined();
  });

  it('should return undefined when no tabs remain given any strategy', () => {
    expect(resolveAfterCloseTarget('left', baseCtx({ remainingTabs: [] }))).toBeUndefined();
  });

  describe('left', () => {
    it("should return the nearest left tab when one exists given 'left'", () => {
      expect(resolveAfterCloseTarget('left', baseCtx())).toBe(2);
    });
    it("should return undefined when no tab is left of the closed index given 'left'", () => {
      expect(resolveAfterCloseTarget('left', baseCtx({
        closedIndex: 0, remainingTabs: [tab(4, 3)],
      }))).toBeUndefined();
    });
  });

  describe('right', () => {
    it("should return the nearest right tab when one exists given 'right'", () => {
      expect(resolveAfterCloseTarget('right', baseCtx())).toBe(4);
    });
    it("should return undefined when no tab is right of the closed index given 'right'", () => {
      expect(resolveAfterCloseTarget('right', baseCtx({
        closedIndex: 10, remainingTabs: [tab(1, 0)],
      }))).toBeUndefined();
    });
  });

  describe('first', () => {
    it("should return the first non-pinned tab when one exists given 'first'", () => {
      expect(resolveAfterCloseTarget('first', baseCtx({
        remainingTabs: [tab(1, 0, { pinned: true }), tab(2, 1)],
      }))).toBe(2);
    });
    it("should return the first tab when all tabs are pinned given 'first'", () => {
      expect(resolveAfterCloseTarget('first', baseCtx({
        remainingTabs: [tab(1, 0, { pinned: true }), tab(2, 1, { pinned: true })],
      }))).toBe(1);
    });
  });

  it("should return the last tab given 'last'", () => {
    expect(resolveAfterCloseTarget('last', baseCtx())).toBe(4);
  });

  describe('opener', () => {
    it("should return undefined when the closed tab has no opener given 'opener'", () => {
      expect(resolveAfterCloseTarget('opener', baseCtx({ closedOpenerTabId: undefined }))).toBeUndefined();
    });
    it("should return the opener when it is still open given 'opener'", () => {
      expect(resolveAfterCloseTarget('opener', baseCtx({ closedOpenerTabId: 2 }))).toBe(2);
    });
    it("should return undefined when the opener is gone given 'opener'", () => {
      expect(resolveAfterCloseTarget('opener', baseCtx({ closedOpenerTabId: 99 }))).toBeUndefined();
    });
  });

  describe('recentlyUsed', () => {
    it("should return the top alive entry when the stack has one given 'recentlyUsed'", () => {
      expect(resolveAfterCloseTarget('recentlyUsed', baseCtx({ recentStack: [4, 2, 1] }))).toBe(4);
    });
    it("should return undefined when every stack entry is closed given 'recentlyUsed'", () => {
      expect(resolveAfterCloseTarget('recentlyUsed', baseCtx({ recentStack: [99] }))).toBeUndefined();
    });
  });
});
