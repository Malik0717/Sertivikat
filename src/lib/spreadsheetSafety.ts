/**
 * Neutralize spreadsheet formula injection by prefixing formula-leading
 * text values with a single quote so spreadsheet viewers treat them as text.
 */
export function sanitizeSpreadsheetCell(val: unknown): string {
  const str = String(val ?? '');
  if (str.length > 0 && /^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}
