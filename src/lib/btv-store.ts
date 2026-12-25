export interface BtvStoreState {
  initialized: boolean;
  items: unknown[];
  shoots: unknown[];
}

const state: BtvStoreState = {
  initialized: true,
  items: [],
  shoots: [],
};

export function getBtvState(): BtvStoreState {
  return state;
}

export function createWorkItemInRegistry(item: Record<string, unknown>): { ok: boolean; item: Record<string, unknown> } {
  state.items.push(item);
  return { ok: true, item };
}

export function scheduleShootWithConflictCheck(shoot: Record<string, unknown>): { ok: boolean; conflict: boolean; shoot: Record<string, unknown> } {
  state.shoots.push(shoot);
  return { ok: true, conflict: false, shoot };
}
