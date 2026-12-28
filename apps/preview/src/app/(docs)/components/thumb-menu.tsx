import copy from '@/copy/thumb-menu.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ThumbMenuPage } from '@/pages/thumb-menu-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Thumb menu',
    '/components/thumb-menu',
    copy.description,
  )
}

export default function ThumbMenuRoute() {
  return <ThumbMenuPage />
}
