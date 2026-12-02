export const maxOfficeDays = 30;

export function parisToday(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(now);
}

export function asDate(day) {
  return new Date(day + 'T00:00:00Z');
}

export function validDay(day) {
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(asDate(day).valueOf()) && asDate(day).toISOString().slice(0, 10) === day;
}

export function addDays(day, offset) {
  const date = asDate(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function periodAvailable(available, start, duration) {
  return Number.isInteger(duration) && duration > 0 && duration <= maxOfficeDays
    && Array.from({ length: duration }, (_, i) => available.has(addDays(start, i))).every(Boolean);
}
