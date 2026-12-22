export const MINUTE = 60_000;
export const DAY = 1440 * MINUTE;
export const DEFAULT_BUDGET = { target: 600, preventive: 800, critical: 950, limit: 1100 };
export const HOBBY = { simple: 10_000, advanced: 2000, bytes: 10_000_000_000 };
export const HISTORY_REFRESH = 60 * MINUTE;

export function budgetPolicy(advanced, limits = DEFAULT_BUDGET) {
  if (advanced >= limits.limit) return { interval: 30 * MINUTE, priority: 30 * MINUTE, blocked: true };
  const minutes = advanced >= limits.critical ? 30 : advanced >= limits.preventive ? 20 : advanced >= limits.target ? 15 : 10;
  return { interval: minutes * MINUTE, priority: (minutes === 10 ? 5 : minutes) * MINUTE, blocked: false };
}

// Keep the oldest partial UTC day until it is entirely outside the last 30 days.
export function recentDays(days = {}, now = Date.now()) {
  const cutoff = Math.floor(now / DAY) - 30;
  return Object.fromEntries(Object.entries(days).filter(([day]) => Number(day) >= cutoff));
}

export function estimate(days, now) {
  return Object.values(recentDays(days, now)).reduce((total, day) => ({
    simple: total.simple + (day.simple ?? 0),
    advanced: total.advanced + (day.advanced ?? 0),
    bytes: total.bytes + (day.bytes ?? 0)
  }), { simple: 0, advanced: 0, bytes: 0 });
}

export function retryDelay(failures, retryAfter, status, now = Date.now(), random = Math.random) {
  const seconds = Number(retryAfter);
  const fromHeader = retryAfter && (Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retryAfter) - now);
  const minimum = status === 'suspended' ? 360 * MINUTE : status === 'error' ? MINUTE : 15_000;
  const max = status === 'suspended' ? DAY : 60 * MINUTE;
  return Math.max(fromHeader || 0, Math.min(max, minimum * 2 ** Math.min(failures - 1, 16)) * (1 + random() / 4));
}
