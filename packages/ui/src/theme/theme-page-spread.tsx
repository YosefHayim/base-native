import type { MovingSpread, SpreadScreen } from './theme-spreads'

export interface PageSpread {
  milliseconds: number
  spread: MovingSpread
  start: Omit<SpreadScreen, 'width' | 'height'>
  showNewTheme: () => Promise<void>
  onEnd: () => void
}

// Only a browser can show the old and the new page at the same time.
export function canSpreadOverPage(): boolean {
  return false
}

export function spreadOverPage(_pageSpread: PageSpread) {}
