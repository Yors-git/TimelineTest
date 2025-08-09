export const DAY_MS = 24 * 60 * 60 * 1000;

export function parseDate(d) {
  return new Date(d + 'T00:00:00');
}

export function formatDate(d) {
  return d.toISOString().slice(0, 10);
}

export function startOfMonth(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

export function addMonths(d, n) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
}

export function getRange(items) {
  let min = Infinity;
  let max = -Infinity;
  for (const it of items) {
    const s = +parseDate(it.start);
    const e = +parseDate(it.end);
    if (s < min) min = s;
    if (e > max) max = e;
  }
  return { min: new Date(min), max: new Date(max) };
}

export function makeClipId(item) {
  const base = String(item.id ?? `${item.name}-${item.start}-${item.end}`);
  return `clip-${base.replace(/\W+/g, '_')}`;
}