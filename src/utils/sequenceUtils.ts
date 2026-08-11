/**
 * sequenceUtils.ts — Auto-sequence code generator with reset capability
 * 
 * Generates formatted codes like BD-2026-001, PM-EXE-2026-001, HLD-2026-001.
 * If list is empty or items are deleted, automatically computes the next sequence number (resets to 001 if no items exist).
 */

export function generateNextCode(
  prefix: string,
  existingCodes: string[],
  digits = 3
): string {
  const currentYear = new Date().getFullYear();
  const pattern = new RegExp(`^${prefix}-${currentYear}-(\\d+)$`, 'i');

  let maxNum = 0;
  for (const code of existingCodes) {
    if (!code) continue;
    const match = code.match(pattern);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  const nextNum = maxNum + 1;
  const numStr = String(nextNum).padStart(digits, '0');
  return `${prefix}-${currentYear}-${numStr}`;
}
