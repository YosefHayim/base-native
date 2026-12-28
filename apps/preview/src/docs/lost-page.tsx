import type { ErrorBoundaryProps } from 'expo-router'
import { useCallback, useEffect } from 'react'

import { loadedSamples } from './loaded-samples'
import { useReportPageLoss } from './page-arrival'

// Stands in for a page that didn't load. The frame says so and offers to try
// again, because the parts of the last page are still there: see page-wait.tsx.
export function LostPage({ retry }: ErrorBoundaryProps) {
  const loadAgain = useCallback(
    function askForLostSamplesToo() {
      loadedSamples.forgetLost()

      return retry()
    },
    [retry],
  )

  useReportPageLoss(loadAgain)

  // The next visit asks for them again too.
  useEffect(function noticeLeaving() {
    return loadedSamples.forgetLost
  }, [])

  return null
}
