// The sums of a wheel picker: where a wheel rests and which choice is there.
import { keepBetween } from '../../device/keep-between'

export interface WheelChoice {
  id: string
  label: string
}

export interface WheelColumn {
  id: string
  choices: readonly WheelChoice[]
}

// The place a column rests on after a drag.
// travel is how far the wheel has moved toward later choices.
export function pickWheelRest(
  travel: number,
  choiceCount: number,
  choiceHeight: number,
): number {
  if (choiceCount < 1) {
    return 0
  }

  if (choiceHeight <= 0) {
    return 0
  }

  if (travel <= 0) {
    return 0
  }

  const lastPlace = pickLastPlace(choiceCount)
  const steps = Math.round(travel / choiceHeight)

  if (steps > lastPlace) {
    return lastPlace
  }

  return steps
}

export function pickLastPlace(choiceCount: number): number {
  if (choiceCount < 1) {
    return 0
  }

  return choiceCount - 1
}

export function clampChoicePlace(place: number, choiceCount: number): number {
  const lastPlace = pickLastPlace(choiceCount)

  return keepBetween(place, 0, lastPlace)
}

export function clampWheelTravel(
  travel: number,
  choiceCount: number,
  choiceHeight: number,
): number {
  const lastTravel = pickLastPlace(choiceCount) * choiceHeight

  return keepBetween(travel, 0, lastTravel)
}

export function pickInitialIds(
  columns: readonly WheelColumn[],
  defaultChosenIds: readonly string[] | null,
): readonly string[] {
  if (defaultChosenIds != null) {
    return defaultChosenIds
  }

  return pickIdsAtIndexes(columns, pickColumnIndexes(columns, null))
}

export function pickColumnIndexes(
  columns: readonly WheelColumn[],
  chosenIds: readonly string[] | null,
): readonly number[] {
  return columns.map(function pickColumnIndex(
    column: WheelColumn,
    place: number,
  ) {
    const chosenId = chosenIds?.[place]
    const foundPlace = column.choices.findIndex(function hasChosenId(
      choice: WheelChoice,
    ) {
      return choice.id == chosenId
    })

    if (foundPlace < 0) {
      return 0
    }

    return foundPlace
  })
}

export function pickIndexAt(indexes: readonly number[], place: number): number {
  return indexes[place] ?? 0
}

export function replaceIndexAt(
  indexes: readonly number[],
  place: number,
  nextIndex: number,
): readonly number[] {
  const nextIndexes = indexes.slice()

  nextIndexes[place] = nextIndex

  return nextIndexes
}

export function pickIdsAtIndexes(
  columns: readonly WheelColumn[],
  indexes: readonly number[],
): readonly string[] {
  return columns.map(function pickColumnId(column: WheelColumn, place: number) {
    const restingPlace = pickIndexAt(indexes, place)
    const chosenPlace = clampChoicePlace(restingPlace, column.choices.length)
    const choice = column.choices[chosenPlace]

    if (choice == null) {
      throw new Error('Wheel column has no choice at the resting place.')
    }

    return choice.id
  })
}
