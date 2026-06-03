/**
 * GST math helpers.
 *
 * Convention: the transaction `amount` is the GROSS amount that changed hands
 * (i.e. base + GST). Most Indian SMB users record what they actually paid /
 * received, so this is the friendlier default.
 *
 *   base = amount * 100 / (100 + rate)
 *   gst  = amount - base
 *
 * Intra-state (party in same state as business): GST is split 50/50 CGST + SGST.
 * Inter-state (party in a different state): the whole GST is IGST.
 *
 * When the party isn't known (no partyStateCode), we assume intra-state.
 */

export function computeGstSplit({ amount, rate, businessStateCode, partyStateCode }) {
  const a = Number(amount) || 0;
  const r = Number(rate) || 0;
  if (a <= 0 || r <= 0) {
    return { base: a, gst: 0, cgst: 0, sgst: 0, igst: 0, interstate: false };
  }
  const base = round2((a * 100) / (100 + r));
  const gst = round2(a - base);
  const interstate = !!partyStateCode && !!businessStateCode && partyStateCode !== businessStateCode;
  if (interstate) {
    return { base, gst, cgst: 0, sgst: 0, igst: gst, interstate: true };
  }
  const half = round2(gst / 2);
  // Avoid rounding-loss penny: SGST absorbs any remainder.
  return { base, gst, cgst: half, sgst: round2(gst - half), igst: 0, interstate: false };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

/** Loose GSTIN syntactic check — 15 chars, alphanumeric. Doesn't validate checksum. */
export function isLikelyGstin(s) {
  if (!s) return false;
  return /^[0-9A-Z]{15}$/.test(String(s).toUpperCase());
}
