import { describe, it, expect } from 'vitest';
import { pickNextFromStack } from './recent-stack';

describe('pickNextFromStack', () => {
  it('should return undefined when the stack is empty given no alive tabs', () => {
    expect(pickNextFromStack([], new Set())).toBeUndefined();
  });
  it('should return the first id when it is alive given a non-empty stack', () => {
    expect(pickNextFromStack([3, 2, 1], new Set([1, 2, 3]))).toBe(3);
  });
  it('should skip the first id when it equals excludeId given an alive stack', () => {
    expect(pickNextFromStack([3, 2, 1], new Set([1, 2, 3]), 3)).toBe(2);
  });
  it('should skip the first id when it is closed given a mixed stack', () => {
    expect(pickNextFromStack([3, 2, 1], new Set([1, 2]))).toBe(2);
  });
  it('should return undefined when no id is usable given a stale stack', () => {
    expect(pickNextFromStack([3, 2], new Set([1]))).toBeUndefined();
  });
  it('should not skip any id when excludeId is undefined given a single alive id', () => {
    expect(pickNextFromStack([1], new Set([1]), undefined)).toBe(1);
  });
  it('should return the third id when the second is closed and the first is excluded given a three-item stack', () => {
    expect(pickNextFromStack([3, 2, 1], new Set([1, 3]), 3)).toBe(1);
  });
});
