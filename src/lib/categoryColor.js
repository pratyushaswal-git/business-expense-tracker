// Stable color + initial avatar for a category name.
// Deterministic hash → palette index, so the same category always picks the
// same color across renders and screens.

const PALETTE = [
  { bg: 'bg-amber-100',   text: 'text-amber-700',   dot: '#f59e0b' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: '#10b981' },
  { bg: 'bg-violet-100',  text: 'text-violet-700',  dot: '#8b5cf6' },
  { bg: 'bg-pink-100',    text: 'text-pink-700',    dot: '#ec4899' },
  { bg: 'bg-orange-100',  text: 'text-orange-700',  dot: '#f97316' },
  { bg: 'bg-cyan-100',    text: 'text-cyan-700',    dot: '#06b6d4' },
  { bg: 'bg-indigo-100',  text: 'text-indigo-700',  dot: '#6366f1' },
  { bg: 'bg-rose-100',    text: 'text-rose-700',    dot: '#f43f5e' },
  { bg: 'bg-lime-100',    text: 'text-lime-700',    dot: '#84cc16' },
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export function categoryStyle(name) {
  return PALETTE[hash(name || '') % PALETTE.length];
}

// Ledgerly --c1..--c8 palette. Stable hex per category name for swatches/charts.
const HEX_PALETTE = [
  '#14b87b', '#5b5bff', '#f59e0b', '#ef4d65',
  '#8b5cf6', '#06b6d4', '#f97316', '#64748b',
];

export function categoryHex(name) {
  return HEX_PALETTE[hash(name || '') % HEX_PALETTE.length];
}

export function categoryInitial(name) {
  const trimmed = (name || '').trim();
  return trimmed ? trimmed[0].toUpperCase() : '?';
}
