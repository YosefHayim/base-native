import type { ChipGroupChip } from 'touchmade/chip-group'

import copy from '@/copy/chip-group.json'

const needIcons: Partial<Record<string, ChipGroupChip['icon']>> = {
  wifi: 'wifi',
  power: 'plug',
  quiet: 'mute',
  food: 'food',
  garden: 'leaf',
  calls: 'phone',
  bikes: 'bike',
  printer: 'print',
}

const interestIcons: Partial<Record<string, ChipGroupChip['icon']>> = {
  walks: 'map',
  food: 'food',
  music: 'music',
  books: 'book',
  gardens: 'leaf',
  sea: 'sun',
}

interface PlaceFilters {
  openTime: string
  needs: readonly string[]
}

export const needChips = copy.needs.map(function describeNeed({
  value,
  label,
}) {
  const chip: ChipGroupChip = {
    value,
    label,
    count: countPlaces({ openTime: 'any', needs: [value] }),
  }
  const icon = needIcons[value]

  if (icon != null) {
    chip.icon = icon
  }

  return chip
})

export const interestChips = copy.interests.map(function describeInterest({
  value,
  label,
}) {
  const chip: ChipGroupChip = { value, label }
  const icon = interestIcons[value]

  if (icon != null) {
    chip.icon = icon
  }

  return chip
})

export function countPlaces({ openTime, needs }: PlaceFilters): number {
  const fittingPlaces = copy.places.filter(function fits(place) {
    const isOpen = openTime == 'any' || place.open.includes(openTime)

    const hasAllNeeds = needs.every(function hasNeed(need) {
      return place.has.includes(need)
    })

    return isOpen && hasAllNeeds
  })

  return fittingPlaces.length
}
