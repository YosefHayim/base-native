import type { ErrorBoundaryProps } from 'expo-router'

import { useReportPageLoss } from './page-arrival'

// Stands in for a page that didn't load. The frame says so and offers to try
// again, because the parts of the last page are still there: see page-wait.tsx.
export function LostPage({ retry }: ErrorBoundaryProps) {
  useReportPageLoss(retry)

  return null
}
