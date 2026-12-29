import { useEffect, useState } from 'react'

import { takeCampaignWords } from '@/docs/component-page/page-address'
import type { AddressWord } from '@/docs/component-page/stage/page-choices'

// The words of the campaign link of this visit, kept in memory for an OK on a
// later page. Null until they are read.
export function useCampaignWords(): readonly AddressWord[] | null {
  const [campaignWords, setCampaignWords] = useState<AddressWord[] | null>(null)

  useEffect(function noticeCampaign() {
    // The router first writes the whole address once more, right after this.
    const timer = setTimeout(function takeWords() {
      setCampaignWords(takeCampaignWords())
    })

    return function stopTimer() {
      clearTimeout(timer)
    }
  }, [])

  return campaignWords
}
