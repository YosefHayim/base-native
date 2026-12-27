import type { BodyAreaId } from './body-map-areas'
import type { BodyMapWords } from './body-map-words'

export type BodyMapLevels = 1 | 2 | 3

export type BodyMapValue = Partial<Record<BodyAreaId, number>>

interface LevelChange {
  value: BodyMapValue
  areaId: BodyAreaId
  levels: BodyMapLevels
}

export function readLevel({ value, areaId, levels }: LevelChange): number {
  const level = value[areaId] ?? 0
  const wholeLevel = Math.round(level)

  return Math.min(Math.max(wholeLevel, 0), levels)
}

// After the strongest level comes none, and an area without one is left out.
export function raiseLevel({
  value,
  areaId,
  levels,
}: LevelChange): BodyMapValue {
  const level = readLevel({ value, areaId, levels })
  const nextValue = { ...value }

  if (level == levels) {
    delete nextValue[areaId]

    return nextValue
  }

  nextValue[areaId] = level + 1

  return nextValue
}

export function listLevelNames(
  levels: BodyMapLevels,
  words: BodyMapWords,
): readonly string[] {
  switch (levels) {
    case 1:
      return [words.notMarked, words.marked]

    case 2:
      return [words.notMarked, words.light, words.strong]

    case 3:
      return [words.notMarked, words.light, words.medium, words.strong]
  }
}
