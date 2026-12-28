import copy from '@/copy/sun-path.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SunPathPage } from '@/pages/sun-path-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sun path',
    '/components/sun-path',
    copy.description,
  )
}

export default function SunPathRoute() {
  return <SunPathPage />
}
