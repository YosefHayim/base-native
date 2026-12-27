import { writeControlMetadata } from '@/docs/page-metadata'
import { IconPage } from '@/pages/icon-page'

export function generateMetadata() {
  return writeControlMetadata('Icon', '/components/icon')
}

export default function IconRoute() {
  return <IconPage />
}
