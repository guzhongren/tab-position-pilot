import { describe, it, expect } from 'vitest';
import { computeTargetIndex } from './tab-position-core';
import type { TabLike } from './tab-position-core';

const ctx = (opener: TabLike | undefined, pinnedCount = 2) => ({ opener, pinnedCount });

describe('computeTargetIndex', () => {
  it("should return the pinned count when position is 'first' given any opener", () => {
    expect(computeTargetIndex('first', ctx(undefined))).toBe(2);
    expect(computeTargetIndex('first', ctx({ index: 5, pinned: false }))).toBe(2);
  });

  it("should return -1 when position is 'last' given any opener", () => {
    expect(computeTargetIndex('last', ctx(undefined))).toBe(-1);
  });

  describe('leftOfOpener', () => {
    it("should return the opener index when it is at or after the pinned count given 'leftOfOpener'", () => {
      expect(computeTargetIndex('leftOfOpener', ctx({ index: 5, pinned: false }))).toBe(5);
    });
    it("should return the pinned count when the opener index is below it given 'leftOfOpener'", () => {
      expect(computeTargetIndex('leftOfOpener', ctx({ index: 0, pinned: false }))).toBe(2);
    });
    it("should return the pinned count when the opener is missing given 'leftOfOpener'", () => {
      expect(computeTargetIndex('leftOfOpener', ctx(undefined))).toBe(2);
    });
  });

  describe('rightOfOpener', () => {
    it("should return opener index + 1 when it is at or after the pinned count given 'rightOfOpener'", () => {
      expect(computeTargetIndex('rightOfOpener', ctx({ index: 5, pinned: false }))).toBe(6);
    });
    it("should return the pinned count when opener index + 1 is below it given 'rightOfOpener'", () => {
      expect(computeTargetIndex('rightOfOpener', ctx({ index: 0, pinned: false }))).toBe(2);
    });
    it("should return the pinned count when the opener is missing given 'rightOfOpener'", () => {
      expect(computeTargetIndex('rightOfOpener', ctx(undefined))).toBe(2);
    });
  });

  it("should return null when position is 'chromeDefault' given any opener", () => {
    expect(computeTargetIndex('chromeDefault', ctx(undefined))).toBeNull();
  });
});
