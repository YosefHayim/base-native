import { writeControlMetadata } from '@/docs/page-metadata'
import { ThumbMenuPage } from '@/pages/thumb-menu-page'

export function generateMetadata() {
  return writeControlMetadata('Thumb menu', '/components/thumb-menu')
}

export default function ThumbMenuRoute() {
  return <ThumbMenuPage />
}
