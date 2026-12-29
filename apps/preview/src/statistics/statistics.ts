import type { PurposeId } from '@/consent/purposes'

import type { AddressWord } from '@/docs/component-page/stage/page-choices'

import type { ActionDetails, CountedAction } from './rules'

export interface Statistics {
  allow: (acceptedIds: readonly PurposeId[], endsAt: number) => void
  countPage: (pathname: string, campaignWords: readonly AddressWord[]) => void
  count: (action: CountedAction, details?: ActionDetails) => void
}

// Only the website counts. The app on a phone never does.
export const statistics: Statistics = {
  allow() {},
  countPage() {},
  count() {},
}
