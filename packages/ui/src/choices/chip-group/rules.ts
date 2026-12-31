import type { IconName } from '../../icons/icon/icon'

export interface ChipGroupChip {
  value: string
  label: string
  icon?: IconName
  // How many results it brings, such as 12 cafés.
  count?: number
  disabled?: boolean
}

interface ChipPress {
  chosenValues: readonly string[]
  pressedValue: string
  limit: number | null
}

interface FoldedChips {
  chips: readonly ChipGroupChip[]
  visibleCount: number
  // Chosen, or let go since the group was folded.
  keptValues: readonly string[]
}

// Null means that the limit is reached and nothing changes.
export function pressOneOfSeveral({
  chosenValues,
  pressedValue,
  limit,
}: ChipPress): string[] | null {
  if (chosenValues.includes(pressedValue)) {
    return chosenValues.filter(function staysChosen(value) {
      return value != pressedValue
    })
  }

  if (limit != null && chosenValues.length >= limit) {
    return null
  }

  return [...chosenValues, pressedValue]
}

// Folding never hides a choice. One single chip is not hidden either, because
// "1 more" would take its place.
export function listFoldedChips({
  chips,
  visibleCount,
  keptValues,
}: FoldedChips): readonly ChipGroupChip[] {
  const foldedChips = chips.filter(function staysVisible(chip, place) {
    return place < visibleCount || keptValues.includes(chip.value)
  })

  if (chips.length - foldedChips.length <= 1) {
    return chips
  }

  return foldedChips
}
