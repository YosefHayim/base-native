import type { KitSettings } from './kit-code.mjs'

export const HAPTICS_IMPORTS: readonly string[]
export const VIBRATE_FUNCTION: string

export function writeDesignFile(settings: KitSettings): string
