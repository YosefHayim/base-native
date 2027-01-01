// A screen reader knows a box that is checked in part as "mixed".
export function pickSpokenChecked(
  checked: boolean | 'indeterminate',
): boolean | 'mixed' {
  if (checked == 'indeterminate') {
    return 'mixed'
  }

  return checked
}
