export function mergeMedalEdits(current = {}, changes = {}) {
  const merged = { ...current };
  for (const [key, next] of Object.entries(changes)) {
    if (!merged[key] || next.updated > merged[key].updated ||
        next.updated === merged[key].updated && next.receipt > merged[key].receipt) merged[key] = next;
  }
  return merged;
}
