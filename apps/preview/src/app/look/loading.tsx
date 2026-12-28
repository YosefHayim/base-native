import { useEffect } from 'react'

import { installDocsDocument } from '@/docs/theme-document'
import { LoadingComparison } from '@/look/loading/loading-comparison'

installDocsDocument()

export default function LoadingRoute() {
  useEffect(installDocsDocument, [])

  return <LoadingComparison />
}
