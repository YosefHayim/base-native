export type PurposeId = 'visits' | 'use'

export const purposeIds: readonly PurposeId[] = ['visits', 'use']

// One higher whenever what is counted, why, by whom or for how long changes.
// Everybody is then asked again.
export const PURPOSES_EDITION = 1
