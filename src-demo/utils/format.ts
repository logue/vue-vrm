/** Formatting helpers for the key-value dumps. */

/** Numbers get 3 decimals; arrays are shown as `[x, y, z]`. */
export function formatValue(value: unknown): string {
  if (typeof value === 'number') return value.toFixed(3);
  if (Array.isArray(value)) return `[${value.map(item => formatValue(item)).join(', ')}]`;
  return String(value);
}
