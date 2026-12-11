export function pickNextFromStack(
  stack: number[],
  aliveIds: Set<number>,
  excludeId?: number,
): number | undefined {
  for (const id of stack) {
    if (id !== excludeId && aliveIds.has(id)) return id;
  }
  return undefined;
}
