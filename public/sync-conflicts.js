export function mergeAttempts(...lists) {
  return [...new Map(lists.flat().map(attempt => [attempt.id, attempt])).values()];
}

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
}

export function sameProgress(left, right) {
  const content = value => {
    if (!value) return value;
    const { updated, ...rest } = value;
    return canonical(rest);
  };
  return JSON.stringify(content(left)) === JSON.stringify(content(right));
}

export function newerRound(previous, next) {
  if (previous?.id === next.id) {
    const position = round => round.index * 2 + Number(['correct', 'wrong'].includes(round.status));
    if (position(previous) !== position(next)) return position(next) > position(previous);
  }
  return !previous || next.updated > previous.updated;
}
