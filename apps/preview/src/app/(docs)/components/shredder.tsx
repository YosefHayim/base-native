import copy from '@/copy/shredder.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ShredderPage } from '@/pages/shredder-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Shredder',
    '/components/shredder',
    copy.description,
  )
}

export default function ShredderRoute() {
  return <ShredderPage />
}
