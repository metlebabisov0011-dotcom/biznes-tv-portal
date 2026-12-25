export interface ExtendedBtvState {
  modules: unknown[];
  updatedAt: string;
}

export function getExtendedBtvState(): ExtendedBtvState {
  return { modules: [], updatedAt: new Date().toISOString() };
}

export function computedDailyAttendanceBalance(input?: unknown): { balance: number; input: unknown } {
  return { balance: 0, input };
}
export function computeDailyAttendanceBalance(input?: unknown): {
  minutes: number;
  status: "ok";
  meta?: unknown;
} {
  return {
    minutes: 0,
    status: "ok",
    meta: input,
  };
}
