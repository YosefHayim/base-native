import { pickTrait } from './avatar-traits'
import { WORLD_PLACES } from './avatar-worlds-drawing'

const SUN_PLACES = [
  { x: 27, y: 29 },
  { x: 36, y: 20 },
  { x: 48, y: 26 },
  { x: 61, y: 20 },
  { x: 70, y: 29 },
]

// Everything about a person's world except its colors.
export function chooseWorld(personName: string) {
  function choose(trait: string, choiceCount: number) {
    return pickTrait({ personName, trait, choiceCount })
  }

  return {
    place: choose('world place', WORLD_PLACES.length),
    shape: choose('world shape', 2),
    hour: choose('world hour', 4),
    sun: choose('world sun', SUN_PLACES.length),
    isMirrored: choose('world side', 2) == 1,
    hasMainLand: choose('world land', 2) == 1,
  }
}

export function findSunPlace(sunNumber: number) {
  return SUN_PLACES[sunNumber] ?? { x: 48, y: 26 }
}
