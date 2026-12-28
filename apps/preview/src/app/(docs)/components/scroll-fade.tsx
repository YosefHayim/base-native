import copy from '@/copy/scroll-fade.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ScrollFadePage } from '@/pages/scroll-fade-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Scroll fade',
    '/components/scroll-fade',
    copy.description,
  )
}

export default function ScrollFadeRoute() {
  return <ScrollFadePage />
}
