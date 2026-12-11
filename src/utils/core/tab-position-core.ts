import type {
  NewTabPositionWithOpener,
  NewTabPositionNoOpener,
} from '../types';

export interface TabLike {
  index: number;
  pinned: boolean;
}

export interface PositionContext {
  opener: TabLike | undefined;
  pinnedCount: number;
}

export function computeTargetIndex(
  position: NewTabPositionWithOpener | NewTabPositionNoOpener,
  ctx: PositionContext,
): number | null {
  const { opener, pinnedCount } = ctx;

  switch (position) {
    case 'first':
      return pinnedCount;
    case 'last':
      return -1;
    case 'leftOfOpener':
      return opener ? Math.max(opener.index, pinnedCount) : pinnedCount;
    case 'rightOfOpener':
      return opener ? Math.max(opener.index + 1, pinnedCount) : pinnedCount;
    case 'chromeDefault':
      return null;
  }
}
