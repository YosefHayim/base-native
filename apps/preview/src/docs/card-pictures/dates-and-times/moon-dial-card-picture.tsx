import { MoonDial } from 'touchmade/moon-dial'

const shrinkingMoonDay = new Date(2026, 8, 1, 22)

export function MoonDialCardPicture() {
  return <MoonDial defaultValue={shrinkingMoonDay} size="sm" />
}
