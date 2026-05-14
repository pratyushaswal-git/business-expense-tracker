// INR + date formatting, ported from the Ledgerly design handoff.

// fmtINR(n, { compact, paise }) — Indian digit grouping.
export function fmtINR(n, opts = {}) {
  if (n == null || isNaN(n)) return '₹0';
  const { compact, paise } = opts;
  const abs = Math.abs(n);
  if (compact && abs >= 10000000) return '₹' + (n / 10000000).toFixed(2) + ' Cr';
  if (compact && abs >= 100000) return '₹' + (n / 100000).toFixed(2) + ' L';
  if (compact && abs >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K';
  const s = Math.round(abs).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const out = (rest ? grouped + ',' : '') + last3;
  return (n < 0 ? '-' : '') + '₹' + out + (paise ? '.00' : '');
}

export function fmtINRCompact(n) {
  return fmtINR(n, { compact: true });
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// fmtDate(iso, 'short' | 'month' | 'monShort'). Parses ISO date as local.
export function fmtDate(iso, fmt = 'short') {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  if (fmt === 'short') return `${String(date.getDate()).padStart(2, '0')} ${MON[date.getMonth()]} ${date.getFullYear()}`;
  if (fmt === 'month') return `${MON_LONG[date.getMonth()]} ${date.getFullYear()}`;
  if (fmt === 'monShort') return MON[date.getMonth()];
  return iso;
}
