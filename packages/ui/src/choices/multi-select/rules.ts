import { hasEverySearchedWord } from '../../words-and-labels/highlight-text/rules'

export interface MultiSelectOption {
  value: string
  label: string
  group?: string
  disabled?: boolean
}

export interface OptionGroup {
  title: string | null
  options: readonly MultiSelectOption[]
}

interface ChipSpace {
  chipWidths: readonly number[]
  // Chips that are chosen but not measured, because they never fit anyway.
  unmeasuredCount: number
  fieldWidth: number
  gap: number
  foldedWidth: number
}

// How many chips stand in the row before the rest folds into "+3".
export function countFittingChips({
  chipWidths,
  unmeasuredCount,
  fieldWidth,
  gap,
  foldedWidth,
}: ChipSpace): number {
  let usedWidth = 0
  let fittingCount = 0

  for (const [place, chipWidth] of chipWidths.entries()) {
    const chipsAfter = chipWidths.length - place - 1 + unmeasuredCount
    let widthForRest = 0

    if (chipsAfter > 0) {
      widthForRest = gap + foldedWidth
    }

    if (usedWidth + chipWidth + widthForRest > fieldWidth) {
      break
    }

    usedWidth += chipWidth + gap
    fittingCount += 1
  }

  return fittingCount
}

export function findOptions(
  options: readonly MultiSelectOption[],
  search: string,
): readonly MultiSelectOption[] {
  return options.filter(function isFound(option) {
    return hasEverySearchedWord(option.label, search)
  })
}

// Groups stand in the order in which their first option comes.
export function groupOptions(
  options: readonly MultiSelectOption[],
): readonly OptionGroup[] {
  const titles = new Set<string | null>()

  for (const option of options) {
    titles.add(option.group ?? null)
  }

  return Array.from(titles).map(function collectGroup(title) {
    return {
      title,
      options: options.filter(function isInGroup(option) {
        return (option.group ?? null) == title
      }),
    }
  })
}

// The chosen values keep the order of the list, not the order of the presses.
export function toggleOption(
  chosenValues: readonly string[],
  toggledValue: string,
  options: readonly MultiSelectOption[],
): readonly string[] {
  if (chosenValues.includes(toggledValue)) {
    return chosenValues.filter(function isKept(chosenValue) {
      return chosenValue != toggledValue
    })
  }

  return sortByList([...chosenValues, toggledValue], options)
}

export function hasEveryOption(
  chosenValues: readonly string[],
  foundOptions: readonly MultiSelectOption[],
): boolean {
  const freeOptions = foundOptions.filter(isOptionFree)

  if (freeOptions.length == 0) {
    return false
  }

  return freeOptions.every(function isChosen(option) {
    return chosenValues.includes(option.value)
  })
}

// Chooses everything that was found, or takes it all back when it is chosen
// already. Options that can't be pressed keep what they are.
export function toggleEveryOption(
  chosenValues: readonly string[],
  foundOptions: readonly MultiSelectOption[],
  options: readonly MultiSelectOption[],
): readonly string[] {
  const freeValues = foundOptions
    .filter(isOptionFree)
    .map(function toValue(option) {
      return option.value
    })

  const otherValues = chosenValues.filter(function isNotFound(chosenValue) {
    return freeValues.includes(chosenValue) == false
  })

  if (hasEveryOption(chosenValues, foundOptions)) {
    return otherValues
  }

  return sortByList([...otherValues, ...freeValues], options)
}

function isOptionFree(option: MultiSelectOption): boolean {
  return option.disabled != true
}

// A value that is no longer on the list stays chosen, at the end.
function sortByList(
  values: readonly string[],
  options: readonly MultiSelectOption[],
): readonly string[] {
  const listedValues = options
    .map(function toValue(option) {
      return option.value
    })
    .filter(function isWanted(value) {
      return values.includes(value)
    })

  const unlistedValues = values.filter(function isUnlisted(value) {
    return listedValues.includes(value) == false
  })

  return [...listedValues, ...unlistedValues]
}
