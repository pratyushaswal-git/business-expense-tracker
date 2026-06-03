import { MODES } from '../db/db.js';

const MODE_LOOKUP = MODES.reduce((acc, m) => {
  acc[m.toLowerCase()] = m;
  return acc;
}, {});

// Common synonyms → canonical mode label
const MODE_SYNONYMS = {
  gpay: 'UPI', phonepe: 'UPI', paytm: 'UPI', upi: 'UPI',
  card: 'Card', credit: 'Card', debit: 'Card',
  bank: 'Bank', neft: 'Bank', imps: 'Bank', rtgs: 'Bank', cheque: 'Bank',
  cash: 'Cash',
};

const INCOME_HINTS = new Set(['income', 'inc', '+', 'received', 'salary', 'invoice']);

/**
 * Parse a quick-add string into transaction fields.
 *
 * Heuristics (forgiving):
 *   - First numeric token (with optional ₹ / decimals) → amount
 *   - Token equal to (or synonym of) a payment mode → mode
 *   - Token starting with "+" or in INCOME_HINTS → type = income
 *   - Token matching (case-insensitive prefix) a known category → category
 *   - Everything remaining → note
 *
 * Pass `categories` as { expense: [{name}], income: [{name}] }.
 *
 * Returns { amount, type, category, mode, note, needsModal, ambiguous }
 *   needsModal = true when amount missing OR category not resolved
 *   ambiguous  = optional reason string for UI hint
 */
export function parseQuickAdd(input, categories) {
  const raw = String(input || '').trim();
  if (!raw) return { needsModal: true, ambiguous: 'empty' };

  // Tokenize, keep original case for note assembly
  const tokens = raw.split(/\s+/);
  const consumed = new Array(tokens.length).fill(false);

  let amount = null;
  let type = 'expense';
  let mode = null;
  let category = null;

  // 1. amount — first numeric-looking token (₹1200, 1,200, 1200.50, 1.2k)
  for (let i = 0; i < tokens.length; i++) {
    const v = parseAmount(tokens[i]);
    if (v != null && v > 0) {
      amount = v;
      consumed[i] = true;
      break;
    }
  }

  // 2. type — '+' prefix or income hint anywhere
  for (let i = 0; i < tokens.length; i++) {
    if (consumed[i]) continue;
    const t = tokens[i].toLowerCase();
    if (t === '+' || t.startsWith('+')) {
      type = 'income';
      consumed[i] = true;
      // a "+1200" form also counts as the amount
      if (amount == null) {
        const v = parseAmount(tokens[i].slice(1));
        if (v != null) amount = v;
      }
      break;
    }
    if (INCOME_HINTS.has(t)) {
      type = 'income';
      consumed[i] = true;
      break;
    }
  }

  // 3. mode — direct match or synonym
  for (let i = 0; i < tokens.length; i++) {
    if (consumed[i]) continue;
    const t = tokens[i].toLowerCase().replace(/[^\w]/g, '');
    if (MODE_LOOKUP[t]) {
      mode = MODE_LOOKUP[t];
      consumed[i] = true;
      break;
    }
    if (MODE_SYNONYMS[t]) {
      mode = MODE_SYNONYMS[t];
      consumed[i] = true;
      break;
    }
  }

  // 4. category — case-insensitive prefix match against the right type
  const cats = (categories && categories[type]) || [];
  for (let i = 0; i < tokens.length; i++) {
    if (consumed[i]) continue;
    const t = tokens[i].toLowerCase();
    const hit = cats.find((c) => c.name.toLowerCase() === t)
              || cats.find((c) => c.name.toLowerCase().startsWith(t) && t.length >= 3);
    if (hit) {
      category = hit.name;
      consumed[i] = true;
      break;
    }
  }

  // 5. note — leftover tokens
  const note = tokens
    .filter((_, i) => !consumed[i])
    .join(' ')
    .trim();

  return {
    amount,
    type,
    category,
    mode: mode || 'UPI',
    note,
    needsModal: amount == null || !category,
    ambiguous: amount == null ? 'no-amount' : !category ? 'no-category' : null,
  };
}

function parseAmount(tok) {
  if (!tok) return null;
  // strip ₹, commas, trailing punctuation
  let s = tok.replace(/[₹,]/g, '').replace(/[.,]$/, '');
  // "1.2k" / "1.2L" suffix
  let mult = 1;
  const last = s.slice(-1).toLowerCase();
  if (last === 'k') { mult = 1000; s = s.slice(0, -1); }
  else if (last === 'l') { mult = 100000; s = s.slice(0, -1); }
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const v = parseFloat(s) * mult;
  return Number.isFinite(v) ? v : null;
}
