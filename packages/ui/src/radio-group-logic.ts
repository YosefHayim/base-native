export function isRadioSelected(
  groupValue: string | null,
  itemValue: string,
): boolean {
  const isNothingSelected = groupValue == null

  if (isNothingSelected) {
    return false
  }

  return groupValue == itemValue
}
