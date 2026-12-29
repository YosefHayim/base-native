export interface KitSettings {
  // Six digits after a #, or null for black and white.
  brand: string | null
  corners: string
  density: string
  colorMode: string
  font: string
  shadows: string
  people: string
  entrance: string
  numbers: string
  selection: string
  speed: string
  language: string
  vibration: string
}

export interface Kit {
  settings: KitSettings
  // The names of components and screens, such as button and cart-screen.
  picks: string[]
}

export type ReadKitCode =
  { kit: Kit; problem: null } | { kit: null; problem: string }

export const settingsOfEmptyCode: KitSettings

export function writeKitCode(kit: {
  settings: KitSettings
  picks: readonly string[]
}): string

export function readKitCode(typedCode: string): ReadKitCode
