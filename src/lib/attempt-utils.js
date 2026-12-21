/**
 * Returns whether an attempt contains an actual selected answer.
 * Legacy attempts without selected_option remain eligible for compatibility.
 */
export function hasSelectedOption(attempt) {
  const row = attempt ?? {};
  if (!Object.prototype.hasOwnProperty.call(row, 'selected_option')) return true;
  return row.selected_option != null && String(row.selected_option).trim() !== '';
}
