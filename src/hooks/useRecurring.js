import { useLiveQuery } from 'dexie-react-hooks';
import { db, LOCAL_USER_ID } from '../db/db.js';
import { computeNextRun, todayIso } from '../lib/rrule.js';

/**
 * All recurring rules for the business (active + paused), sorted by next run date.
 */
export function useRecurringRules(businessId) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const rows = await db.recurring_rules.where('businessId').equals(businessId).toArray();
      return rows.sort((a, b) => String(a.nextRunAt).localeCompare(String(b.nextRunAt)));
    },
    [businessId],
  );
}

/** Just the rules whose nextRunAt is today or earlier and that are active. */
export function useDueRecurring(businessId) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const today = todayIso();
      const rows = await db.recurring_rules.where('businessId').equals(businessId).toArray();
      return rows
        .filter((r) => r.active && r.nextRunAt && r.nextRunAt <= today)
        .sort((a, b) => String(a.nextRunAt).localeCompare(String(b.nextRunAt)));
    },
    [businessId],
  );
}

export async function createRecurringRule(businessId, { name, template, cadence, startDate }) {
  const anchor = startDate || todayIso();
  // First nextRunAt: compute strictly-after `(anchor - 1 day)` so today qualifies.
  const yesterday = (() => {
    const d = new Date(anchor);
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  })();
  const nextRunAt = computeNextRun(cadence, yesterday);
  return db.recurring_rules.add({
    businessId,
    name,
    template,
    cadence,
    startDate: anchor,
    nextRunAt,
    active: 1,
    createdAt: Date.now(),
  });
}

export async function updateRecurringRule(id, patch) {
  await db.recurring_rules.update(id, patch);
}

export async function deleteRecurringRule(id) {
  await db.recurring_rules.delete(id);
}

export async function setRecurringActive(id, active) {
  await db.recurring_rules.update(id, { active: active ? 1 : 0 });
}

/**
 * Materialise a due rule: insert a transaction stamped at the rule's nextRunAt
 * and bump the rule's nextRunAt to its next occurrence.
 */
export async function approveRecurring(rule) {
  const t = rule.template || {};
  await db.transactions.add({
    date: rule.nextRunAt,
    type: t.type || 'expense',
    category: t.category,
    amount: Number(t.amount) || 0,
    note: t.note || '',
    mode: t.mode || 'UPI',
    accountId: t.accountId || null,
    partyId: t.partyId || null,
    tags: t.tags || [],
    ...(t.gstRate ? { gstRate: t.gstRate, hsnSac: t.hsnSac, invoiceNo: t.invoiceNo, isGstClaimable: t.isGstClaimable } : {}),
    userId: LOCAL_USER_ID,
    createdAt: Date.now(),
    source: 'recurring',
    recurringRuleId: rule.id,
  });
  await db.recurring_rules.update(rule.id, {
    nextRunAt: computeNextRun(rule.cadence, rule.nextRunAt),
    lastRunAt: rule.nextRunAt,
  });
}

/**
 * Skip a due occurrence — just bump the nextRunAt, don't create a transaction.
 */
export async function skipRecurring(rule) {
  await db.recurring_rules.update(rule.id, {
    nextRunAt: computeNextRun(rule.cadence, rule.nextRunAt),
  });
}
