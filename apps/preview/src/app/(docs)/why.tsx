import copy from '@/copy/why.json'
import { writePageMetadata } from '@/docs/page-metadata'
import { WhyGuide } from '@/pages/guides/why'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.searchTitle,
    description: copy.searchDescription,
    path: '/why',
  })
}

export default function WhyRoute() {
  return <WhyGuide />
}
