export type AccordionSelection = 'single' | 'multiple'

function pickNextSingleOpenKey(
  current: readonly string[],
  itemValue: string,
  collapsible: boolean,
): readonly string[] {
  const staysOpen = collapsible == false

  if (staysOpen) {
    return [itemValue]
  }

  const isAlreadyOpen = current.includes(itemValue)

  if (isAlreadyOpen) {
    return []
  }

  return [itemValue]
}

function pickNextMultipleOpenKeys(
  current: readonly string[],
  itemValue: string,
): readonly string[] {
  function keepOtherOpenKey(openKey: string) {
    return openKey != itemValue
  }

  const isAlreadyOpen = current.includes(itemValue)

  if (isAlreadyOpen) {
    return current.filter(keepOtherOpenKey)
  }

  return [...current, itemValue]
}

export function pickNextAccordionValue(
  current: readonly string[],
  itemValue: string,
  type: AccordionSelection,
  collapsible: boolean,
): readonly string[] {
  const isMultiple = type == 'multiple'

  // Multiple ignores collapsible, so this returns before that flag is read.
  if (isMultiple) {
    return pickNextMultipleOpenKeys(current, itemValue)
  }

  return pickNextSingleOpenKey(current, itemValue, collapsible)
}
