import type { ErrorBoundaryProps } from 'expo-router'
import { useCallback, useEffect } from 'react'

import { forgetLostParts } from '@/docs/window/late-parts'
import { useReportPageLoss } from './page-arrival'

// Stands in for a page that didn't load. The frame says so and offers to try
// again, because the parts of the last page are still there: see page-wait.tsx.
export function LostPage({ retry }: ErrorBoundaryProps) {
  const loadAgain = useCallback(
    function askForLostPartsToo() {
      forgetLostParts()

      return retry()
    },
    [retry],
  )

  useReportPageLoss(loadAgain)

  // The next visit asks for them again too.
  useEffect(function noticeLeaving() {
    return forgetLostParts
  }, [])

  return null
}
