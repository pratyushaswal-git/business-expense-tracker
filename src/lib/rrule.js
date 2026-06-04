/**
 * Cadence math — a thin substitute for full RRULE.
 *
 * Supported cadences:
 *   { kind: 'monthly', dayOfMonth: 1..28 }
 *   { kind: 'weekly',  dayOfWeek: 0..6, interval: 1+ }  (interval = "every N weeks")
 *   { kind: 'yearly',  monthOfYear: 0..11, dayOfMonth: 1..28 }
 *   { kind: 'custom',  intervalDays: 1+ }                (every N days from anchor)
 *
 * Dates are exchanged as ISO date strings (YYYY-MM-DD) to stay timezone-stable
 * and match the format used for transaction.date elsewhere.
 *
 * computeNextRun(cadence, afterIso?):
 *   Returns the next occurrence STRICTLY AFTER `afterIso` (defaults to today).
 *   For "due today" detection use `nextRunAt <= todayIso()`.
 */

export const CADENCE_KINDS = [
  { key: 'monthly', label: 'Monthly' },
  { key: 'weekly',  label: 'Weekly' },
  { key: 'yearly',  label: 'Yearly' },
  { key: 'custom',  label: 'Every N days' },
];

export const WEEKDAYS = [
  { key: 0, label: 'Sun' },
  { key: 1, label: 'Mon' },
  { key: 2, label: 'Tue' },
  { key: 3, label: 'Wed' },
  { key: 4, label: 'Thu' },
  { key: 5, label: 'Fri' },
  { key: 6, label: 'Sat' },
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function toIso(d) {
  return d.toISOString().slice(0, 10);
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number(n) || min));
}

function parseIso(s) {
  // Treat ISO date as local midnight, not UTC — prevents off-by-one for users
  // east of UTC where toISOString() of "today" can yield tomorrow's date.
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Next occurrence strictly after `afterIso`. Returns ISO date string.
 */
export function computeNextRun(cadence, afterIso = todayIso()) {
  const after = parseIso(afterIso);

  switch (cadence?.kind) {
    case 'monthly': {
      const day = clamp(cadence.dayOfMonth, 1, 28);
      let next = new Date(after.getFullYear(), after.getMonth(), day);
      if (next <= after) next = new Date(after.getFullYear(), after.getMonth() + 1, day);
      return toIso(next);
    }
    case 'weekly': {
      const interval = Math.max(1, Number(cadence.interval) || 1);
      const target = clamp(cadence.dayOfWeek, 0, 6);
      const diff = ((target - after.getDay() + 7) % 7) || 7 * interval;
      const next = new Date(after);
      next.setDate(after.getDate() + diff);
      return toIso(next);
    }
    case 'yearly': {
      const month = clamp(cadence.monthOfYear, 0, 11);
      const day = clamp(cadence.dayOfMonth, 1, 28);
      let next = new Date(after.getFullYear(), month, day);
      if (next <= after) next = new Date(after.getFullYear() + 1, month, day);
      return toIso(next);
    }
    case 'custom': {
      const interval = Math.max(1, Number(cadence.intervalDays) || 30);
      const next = new Date(after);
      next.setDate(after.getDate() + interval);
      return toIso(next);
    }
    default:
      return afterIso;
  }
}

/**
 * Human-readable cadence description for cards and lists.
 */
export function describeCadence(cadence) {
  if (!cadence) return '';
  switch (cadence.kind) {
    case 'monthly': return `Monthly on day ${clamp(cadence.dayOfMonth, 1, 28)}`;
    case 'weekly': {
      const interval = Math.max(1, Number(cadence.interval) || 1);
      const day = WEEKDAYS[clamp(cadence.dayOfWeek, 0, 6)].label;
      return interval === 1 ? `Every ${day}` : `Every ${interval} weeks on ${day}`;
    }
    case 'yearly':
      return `Yearly on ${MONTHS[clamp(cadence.monthOfYear, 0, 11)]} ${clamp(cadence.dayOfMonth, 1, 28)}`;
    case 'custom':
      return `Every ${Math.max(1, Number(cadence.intervalDays) || 30)} days`;
    default: return '';
  }
}
