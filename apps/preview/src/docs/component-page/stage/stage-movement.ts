import type { ThemeMode } from 'touchmade/theme-toggle'

// The app on a phone shows one device, its own, so its stage changes at once.
// The website has the movements, in stage-movement.web.ts.
export function keepPictureOfStage(_themeMode: ThemeMode) {}

export function keepPlacesBelow() {}

export function keepPictureOfTheme(_themeMode: ThemeMode) {}

export function keepPictureOfSettings(_themeMode: ThemeMode) {}

export function bringInNewStage() {}

export function arrangeSettings(_isOpen: boolean) {}

export function showStageAboveSettings() {}
