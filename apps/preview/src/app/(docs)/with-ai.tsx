import copy from '@/copy/with-ai.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { WithAiGuide } from '@/pages/guides/with-ai'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.searchTitle,
    description: copy.searchDescription,
    path: '/with-ai',
  })
}

export default function WithAiRoute() {
  return <WithAiGuide />
}
