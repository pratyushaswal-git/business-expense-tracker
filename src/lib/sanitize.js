export function sanitizeText(value) {
  if (value == null) return '';
  return String(value).replace(/<[^>]*>/g, '').trim();
}
