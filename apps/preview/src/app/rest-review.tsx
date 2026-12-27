import { useEffect } from 'react'

import copy from '@/copy/rest-review.json'
import { writeTabTitle } from '@/docs/page-metadata'
import { installDocsDocument } from '@/docs/theme-document'
import { RestReviewScreen } from '@/pages/rest-review-screen'

installDocsDocument()

export function generateMetadata() {
  return { title: writeTabTitle(copy.title), description: copy.note }
}

export default function RestReviewRoute() {
  useEffect(installDocsDocument, [])

  return <RestReviewScreen />
}
